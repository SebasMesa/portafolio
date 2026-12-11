import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { CRAFT_BANDS } from '../content/craft.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './CraftSection.module.css';

gsap.registerPlugin(ScrollTrigger);

export function CraftSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;

      ScrollTrigger.create({
        trigger: root,
        start: 'top 76%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });

      const rows = gsap.utils.toArray<HTMLElement>('[data-craft-row]');
      rows.forEach((row, index) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            delay: index * 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 88%',
              once: true,
            },
          },
        );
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
                      <em className={styles.headingItalic}>{dict.craft.titleItalic}</em>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <p className={styles.intro}>{dict.craft.intro}</p>
        </div>

        <ol className={styles.ledger}>
          {CRAFT_BANDS.map((band) => (
            <li key={band.id} data-craft-row className={styles.bandRow}>
              <span className={styles.bandIndex}>{band.index}</span>
              <h3 className={styles.bandTitle}>{band.title[locale]}</h3>
              <div className={styles.bandBody}>
                <p className={styles.bandDesc}>{band.description[locale]}</p>
                <ul className={styles.techRow}>
                  {band.technologies.map((tech) => (
                    <li key={tech} className={styles.techItem}>
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
