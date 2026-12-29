import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { MotionConfig } from 'motion/react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getQualitySnapshot, subscribeQuality } from './config/quality.config.ts';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import { useI18n } from './i18n/useI18n.ts';
import type { Dictionary, Locale } from './i18n/types.ts';
import {
  setActiveChapter,
  setActiveWorkSlug,
  useAtmosphere,
} from './motion/atmosphereStore.ts';
import { refreshScrollTriggers, startScrollRuntime } from './motion/scrollRuntime.ts';
import { OpticalCanvas } from './webgl/OpticalCanvas.tsx';
import { CurvedPreloader } from './components/ui/CurvedPreloader.tsx';
import { ArchitecturalFrameHud } from './components/ui/ArchitecturalFrameHud.tsx';
import { OpticalCursor } from './components/ui/OpticalCursor.tsx';
import { SiteHeader } from './components/ui/SiteHeader.tsx';
import { ChapterDock } from './components/ui/ChapterDock.tsx';
import { DebugHud } from './components/ui/DebugHud.tsx';
import { CaseStudyPortal } from './components/works/CaseStudyPortal.tsx';
import { SecretTerminal } from './easterEggs/SecretTerminal.tsx';
import { SecretToast } from './easterEggs/SecretToast.tsx';
import { useEasterEggs } from './easterEggs/useEasterEggs.ts';
import { getRegisteredSections } from './sections/registry.tsx';
import styles from './App.module.css';

const LazySignatureLabB1 = lazy(() =>
  import('./lab/SignatureLabB1.tsx').then((m) => ({ default: m.SignatureLabB1 })),
);

gsap.registerPlugin(ScrollTrigger);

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
    getQualitySnapshot,
  );
  const { dict } = useI18n();
  const { activeWorkSlug } = useAtmosphere();
  const mainRef = useRef<HTMLElement | null>(null);
  const sections = useMemo(() => getRegisteredSections(), []);
  const labMode = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get('lab'),
    () => null,
  );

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
          <CurvedPreloader skip={quality.reducedMotion || quality.noIntro} />
          <OpticalCursor disabled={quality.reducedMotion} />
          <SiteHeader reducedMotion={quality.reducedMotion} />
          <ArchitecturalFrameHud reducedMotion={quality.reducedMotion} />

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

          <ChapterDock sections={sections} reducedMotion={quality.reducedMotion} />
          <CaseStudyPortal
            slug={activeWorkSlug}
            reducedMotion={quality.reducedMotion}
            onClose={handleCloseWork}
            onOpenWork={handleOpenWork}
          />
          <SecretToast reducedMotion={quality.reducedMotion} />
          <SecretTerminal
            reducedMotion={quality.reducedMotion}
            onOpenWork={handleOpenWork}
          />
        </>
      )}
      <DebugHud quality={quality} />
    </div>
  );
}

export interface AppProps {
  readonly initialLocale: Locale;
  readonly initialDict: Dictionary;
}

export function App({ initialLocale, initialDict }: AppProps) {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider initialLocale={initialLocale} initialDict={initialDict}>
        <PortfolioShell />
      </I18nProvider>
    </MotionConfig>
  );
}
