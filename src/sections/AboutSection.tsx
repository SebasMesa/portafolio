import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { ABOUT_BLOCKS, ABOUT_FACTS } from '../content/about.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './AboutSection.module.css';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection({ sectionId, reducedMotion }: SectionComponentProps) {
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
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="about-heading"
      className={styles.about}
    >
      <div className={styles.inner}>
        <div className={styles.stickyCol}>
          <span aria-hidden="true" className={styles.ghostIndex}>
            04
          </span>

          <div id="about-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'about-title',
                  content: (
                    <>
                      {dict.about.titleRegular}{' '}
                      <span className={styles.headingLight}>{dict.about.titleLight}</span>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <dl className={styles.factsLedger}>
            {ABOUT_FACTS.map((fact) => (
              <div key={fact.key} className={styles.factRow}>
                <dt className={styles.factLabel}>{fact.label[locale]}</dt>
                <dd className={styles.factValue}>{fact.value[locale]}</dd>
              </div>
            ))}
            <div className={styles.factRow}>
              <dt className={styles.factLabel}>{dict.about.coordinatesLabel}</dt>
              <dd className={styles.factValue}>{dict.hero.coordinates}</dd>
            </div>
          </dl>
        </div>

        <div className={styles.blocksCol}>
          {ABOUT_BLOCKS.map((block) => (
            <article key={block.id} className={styles.block}>
              <h3 className={styles.blockHeading}>{block.heading[locale]}</h3>
              <p className={styles.blockBody}>{block.body[locale]}</p>
            </article>
          ))}

          <p className={styles.extensionNote}>{dict.about.extensionNote}</p>
        </div>
      </div>
    </section>
  );
}
