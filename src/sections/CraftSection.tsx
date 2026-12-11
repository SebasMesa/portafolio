import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { ScrollScrubText } from '../components/ui/ScrollScrubText.tsx';
import { VelocityMarquee } from '../components/ui/VelocityMarquee.tsx';
import { CRAFT_BANDS } from '../content/craft.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './CraftSection.module.css';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_STACK = [
  'React 19',
  'TypeScript',
  'Next.js 16',
  'Node.js',
  'PostgreSQL',
  'Supabase RLS',
  'WebGL2',
  'GLSL 300 ES',
  'Python',
  'PHP',
  'MySQL',
  'Tailwind CSS',
  'Angular',
  'Firebase',
] as const;

export function CraftSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [openBandId, setOpenBandId] = useState<string | null>(CRAFT_BANDS[0]?.id ?? null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;

      ScrollTrigger.create({
        trigger: root,
        start: 'top 78%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="craft-heading"
      className={styles.craft}
    >
      <div aria-hidden="true" className={styles.archDivider}>
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className={styles.archSvg}>
          <path d="M0,42 Q600,0 1200,42" className={styles.archPath} />
        </svg>
      </div>

      <div className={styles.inner}>
        <div className={styles.headerGrid}>
          <div id="craft-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'craft-title',
                  content: (
                    <>
                      {dict.craft.titleRegular}{' '}
                      <span className={styles.headingLight}>{dict.craft.titleLight}</span>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <ScrollScrubText
            text={dict.craft.manifesto}
            reducedMotion={reducedMotion}
            className={styles.manifesto}
          />
        </div>

        <VelocityMarquee items={MARQUEE_STACK} reducedMotion={reducedMotion} />

        <ol className={styles.ledger}>
          {CRAFT_BANDS.map((band) => {
            const isOpen = openBandId === band.id;
            return (
              <li key={band.id} className={styles.bandItem}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  className={styles.bandTrigger}
                  onClick={() => {
                    setOpenBandId((prev) => (prev === band.id ? null : band.id));
                  }}
                >
                  <span className={styles.bandIndex}>{band.index}</span>
                  <h3 className={styles.bandTitle}>{band.title[locale]}</h3>
                  <span className={styles.bandAction}>
                    {isOpen ? dict.craft.collapseLabel : dict.craft.expandLabel}{' '}
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      key={`${band.id}-detail`}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
                      className={styles.bandDetail}
                    >
                      <p className={styles.bandDesc}>{band.description[locale]}</p>
                      <ul className={styles.techRow}>
                        {band.technologies.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
