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
} from './config/quality.config.ts';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import { useI18n } from './i18n/useI18n.ts';
import type { Dictionary, Locale } from './i18n/types.ts';
import {
  markIntroComplete,
  setActiveChapter,
  setActiveWorkSlug,
  useAtmosphere,
} from './motion/atmosphereStore.ts';
import { refreshScrollTriggers, startScrollRuntime } from './motion/scrollRuntime.ts';
import { OpticalCanvas } from './webgl/OpticalCanvas.tsx';
import { OpticalCursor } from './components/ui/OpticalCursor.tsx';
import { SiteHeader } from './components/ui/SiteHeader.tsx';
import { DebugHud } from './components/ui/DebugHud.tsx';
import { useEasterEggState } from './easterEggs/easterEggStore.ts';
import { useEasterEggs } from './easterEggs/useEasterEggs.ts';
import { getRegisteredSections } from './sections/registry.tsx';
import styles from './App.module.css';

gsap.registerPlugin(ScrollTrigger);

// Se cargan solo cuando hacen falta: la ficha al abrir un proyecto y los trucos ocultos al activarse.
const CaseStudyPortal = lazy(() =>
  import('./components/works/CaseStudyPortal.tsx').then((m) => ({ default: m.CaseStudyPortal })),
);
const SecretLayer = lazy(() => import('./easterEggs/SecretLayer.tsx'));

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
  const { activeWorkSlug } = useAtmosphere();
  const mainRef = useRef<HTMLElement | null>(null);
  const sections = useMemo(() => getRegisteredSections(), []);
  const eggs = useEasterEggState();
  // Una vez montadas, la ficha y los trucos se quedan montados para cerrar con su animación.
  const [portalWanted, setPortalWanted] = useState<boolean>(false);
  const [eggsWanted, setEggsWanted] = useState<boolean>(false);
  if (!portalWanted && activeWorkSlug !== null) setPortalWanted(true);
  if (!eggsWanted && (eggs.toast !== null || eggs.terminalOpen)) setEggsWanted(true);

  useEffect(() => {
    const stopRuntime = startScrollRuntime(quality.reducedMotion);
    return () => {
      stopRuntime();
    };
  }, [quality.reducedMotion]);

  useEffect(() => {
    markIntroComplete();
  }, []);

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
      <OpticalCursor disabled={quality.reducedMotion} />
      <SiteHeader sections={sections} reducedMotion={quality.reducedMotion} />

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

      {portalWanted ? (
        <Suspense fallback={null}>
          <CaseStudyPortal
            slug={activeWorkSlug}
            reducedMotion={quality.reducedMotion}
            onClose={handleCloseWork}
            onOpenWork={handleOpenWork}
          />
        </Suspense>
      ) : null}
      {eggsWanted ? (
        <Suspense fallback={null}>
          <SecretLayer reducedMotion={quality.reducedMotion} onOpenWork={handleOpenWork} />
        </Suspense>
      ) : null}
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
    <I18nProvider initialLocale={initialLocale} initialDict={initialDict}>
      <PortfolioShell />
    </I18nProvider>
  );
}
