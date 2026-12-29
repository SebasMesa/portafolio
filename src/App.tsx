import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  getQualitySnapshot,
  getServerQualitySnapshot,
  subscribeQuality,
  syncClientQuality,
} from './config/quality.config.ts';
import { PROJECTS } from './content/projects.ts';
import {
  hydrateEasterEggsFromSession,
  useEasterEggState,
} from './easterEggs/easterEggStore.ts';
import { useEasterEggs } from './easterEggs/useEasterEggs.ts';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import { useI18n } from './i18n/useI18n.ts';
import type { Dictionary, Locale } from './i18n/types.ts';
import {
  setActiveChapter,
  setActiveWorkSlug,
  setIndexOpen,
  useAtmosphere,
} from './motion/atmosphereStore.ts';
import { refreshScrollTriggers, startScrollRuntime } from './motion/scrollRuntime.ts';
import { OpticalCanvas } from './webgl/OpticalCanvas.tsx';
import { SiteHeader } from './components/ui/SiteHeader.tsx';
import { IndexPanel } from './components/ui/IndexPanel.tsx';
import { MobileWhatsAppBar } from './components/ui/MobileWhatsAppBar.tsx';
import { getRegisteredSections } from './sections/registry.tsx';
import { getPrimaryNavSections } from './sections/sectionsMeta.ts';
import styles from './App.module.css';

gsap.registerPlugin(ScrollTrigger);

const LazySignatureLabB1 = lazy(() =>
  import('./lab/SignatureLabB1.tsx').then((m) => ({ default: m.SignatureLabB1 })),
);
const LazyOpticalCursor = lazy(() =>
  import('./components/ui/OpticalCursor.tsx').then((m) => ({ default: m.OpticalCursor })),
);
const LazyCaseStudyPortal = lazy(() =>
  import('./components/works/CaseStudyPortal.tsx').then((m) => ({ default: m.CaseStudyPortal })),
);
const LazySecretTerminal = lazy(() =>
  import('./easterEggs/SecretTerminal.tsx').then((m) => ({ default: m.SecretTerminal })),
);
const LazySecretToast = lazy(() =>
  import('./easterEggs/SecretToast.tsx').then((m) => ({ default: m.SecretToast })),
);
const LazyDebugHud = lazy(() =>
  import('./components/ui/DebugHud.tsx').then((m) => ({ default: m.DebugHud })),
);

const WORK_HASH_PREFIX = '#proyecto/';
const LEGACY_WORK_HASH_PREFIX = '#obra/';

function readWorkSlugFromHash(hash: string): string | null {
  for (const prefix of [WORK_HASH_PREFIX, LEGACY_WORK_HASH_PREFIX]) {
    if (hash.startsWith(prefix)) {
      const raw = hash.slice(prefix.length).trim();
      return raw.length > 0 ? decodeURIComponent(raw) : null;
    }
  }
  return null;
}

function PortfolioShell() {
  useEasterEggs();
  const quality = useSyncExternalStore(
    subscribeQuality,
    getQualitySnapshot,
    getServerQualitySnapshot,
  );
  const { dict } = useI18n();
  const { activeWorkSlug, indexOpen } = useAtmosphere();
  const { terminalOpen, toast } = useEasterEggState();
  const mainRef = useRef<HTMLElement | null>(null);
  const indexTriggerRef = useRef<HTMLButtonElement | null>(null);
  const sections = useMemo(() => getRegisteredSections(), []);
  const primarySections = useMemo(() => getPrimaryNavSections(), []);
  const [cursorEligible, setCursorEligible] = useState<boolean>(false);

  const labMode = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get('lab'),
    () => null,
  );

  // Sincroniza hardware real, easter eggs y elegibilidad de cursor solo tras hidratar
  useEffect(() => {
    hydrateEasterEggsFromSession();
    const stopQuality = syncClientQuality();
    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(hover: hover) and (pointer: fine)')
        : null;
    const syncCursor = () => {
      setCursorEligible(mq?.matches === true);
    };
    const rafId = window.requestAnimationFrame(syncCursor);
    mq?.addEventListener('change', syncCursor);

    return () => {
      window.cancelAnimationFrame(rafId);
      mq?.removeEventListener('change', syncCursor);
      stopQuality();
    };
  }, []);

  useEffect(() => {
    const stopRuntime = startScrollRuntime(quality.reducedMotion);
    return () => {
      stopRuntime();
    };
  }, [quality.reducedMotion]);

  useEffect(() => {
    const syncHash = () => {
      setActiveWorkSlug(readWorkSlugFromHash(window.location.hash));
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
    };
  }, []);

  useGSAP(
    () => {
      const container = mainRef.current;
      if (container === null) return;

      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el === null) continue;

        ScrollTrigger.create({
          trigger: el,
          start: 'top 48%',
          end: 'bottom 48%',
          onEnter: () => {
            setActiveChapter(section.id, section.polarity, section.mood);
          },
          onEnterBack: () => {
            setActiveChapter(section.id, section.polarity, section.mood);
          },
        });
      }

      refreshScrollTriggers();
    },
    { scope: mainRef, dependencies: [sections] },
  );

  const handleOpenWork = useCallback((slug: string) => {
    const targetHash = `${WORK_HASH_PREFIX}${encodeURIComponent(slug)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    setActiveWorkSlug(slug);
  }, []);

  const handleCloseWork = useCallback(() => {
    if (
      window.location.hash.startsWith(WORK_HASH_PREFIX) ||
      window.location.hash.startsWith(LEGACY_WORK_HASH_PREFIX)
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setActiveWorkSlug(null);
  }, []);

  const handleToggleIndex = useCallback(() => {
    setIndexOpen(!indexOpen);
  }, [indexOpen]);

  const handleCloseIndex = useCallback(() => {
    setIndexOpen(false);
  }, []);

  const hasBlockingOverlay = indexOpen || activeWorkSlug !== null || terminalOpen;

  return (
    <div className={styles.shell}>
      <a href="#main-content" className="skip-link">
        {dict.skipToContent}
      </a>

      <OpticalCanvas quality={quality} />
      {labMode === 'b1' ? (
        <Suspense fallback={null}>
          <LazySignatureLabB1 reducedMotion={quality.reducedMotion} />
        </Suspense>
      ) : (
        <>
          {cursorEligible && !quality.reducedMotion ? (
            <Suspense fallback={null}>
              <LazyOpticalCursor disabled={quality.reducedMotion} />
            </Suspense>
          ) : null}

          <div inert={hasBlockingOverlay}>
            <SiteHeader
              primarySections={primarySections}
              reducedMotion={quality.reducedMotion}
              indexOpen={indexOpen}
              onToggleIndex={handleToggleIndex}
              indexTriggerRef={indexTriggerRef}
            />

            <main ref={mainRef} id="main-content" className={styles.main}>
              {sections.map((section) => {
                const SectionComponent = section.Component;
                return (
                  <div key={section.id} className={styles.sectionFrame}>
                    <SectionComponent
                      sectionId={section.id}
                      reducedMotion={quality.reducedMotion}
                      onOpenWork={handleOpenWork}
                    />
                  </div>
                );
              })}
            </main>

            <MobileWhatsAppBar hiddenByOverlay={hasBlockingOverlay} />
          </div>

          <IndexPanel
            open={indexOpen}
            sections={sections}
            projects={PROJECTS}
            reducedMotion={quality.reducedMotion}
            onClose={handleCloseIndex}
            onOpenWork={handleOpenWork}
            returnFocusRef={indexTriggerRef}
          />

          {activeWorkSlug !== null ? (
            <Suspense fallback={null}>
              <LazyCaseStudyPortal
                slug={activeWorkSlug}
                reducedMotion={quality.reducedMotion}
                onClose={handleCloseWork}
                onOpenWork={handleOpenWork}
              />
            </Suspense>
          ) : null}

          {toast !== null ? (
            <Suspense fallback={null}>
              <LazySecretToast reducedMotion={quality.reducedMotion} />
            </Suspense>
          ) : null}

          {terminalOpen ? (
            <Suspense fallback={null}>
              <LazySecretTerminal
                reducedMotion={quality.reducedMotion}
                onOpenWork={handleOpenWork}
              />
            </Suspense>
          ) : null}
        </>
      )}

      {quality.debugEnabled ? (
        <Suspense fallback={null}>
          <LazyDebugHud quality={quality} />
        </Suspense>
      ) : null}
    </div>
  );
}

export interface AppProps {
  readonly initialLocale: Locale;
  readonly initialDict: Dictionary;
}

export function App({ initialLocale, initialDict }: AppProps) {
  return (
    <I18nProvider initialLocale={initialLocale} initialDict={initialDict}>
      <PortfolioShell />
    </I18nProvider>
  );
}
