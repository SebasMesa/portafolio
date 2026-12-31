import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { buildWhatsAppUrl } from '../components/ui/whatsapp.ts';
import { AUTHOR_PROFILE } from '../content/about.ts';
import { recordCopyStreak } from '../easterEggs/easterEggStore.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './ContactSection.module.css';

gsap.registerPlugin(ScrollTrigger);

type CopyStatus = 'idle' | 'copied' | 'error';

export function ContactSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const streakRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const [copyStreak, setCopyStreak] = useState<number>(0);
  const [blurring, setBlurring] = useState<boolean>(false);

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

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const resetTimer = window.setTimeout(() => {
      setBlurring(true);
      window.setTimeout(() => {
        setCopyStatus('idle');
        setBlurring(false);
      }, 110);
    }, 2400);

    return () => {
      window.clearTimeout(resetTimer);
    };
  }, [copyStatus]);

  const handleCopyEmail = async () => {
    setBlurring(true);
    let nextStatus: CopyStatus = 'copied';
    try {
      await navigator.clipboard.writeText(AUTHOR_PROFILE.email);
    } catch {
      nextStatus = 'error';
    }

    const now = performance.now();
    const s = streakRef.current;
    const nextStreak = now - s.lastAt <= 5000 ? s.count + 1 : 1;
    streakRef.current = { count: nextStreak, lastAt: now };
    if (nextStreak === 3) {
      recordCopyStreak(locale);
    }

    window.setTimeout(() => {
      setCopyStatus(nextStatus);
      setCopyStreak(nextStreak);
      setBlurring(false);
    }, 90);
  };

  const orbCopiedText =
    copyStreak >= 3
      ? dict.contact.orbCopiedThird
      : copyStreak === 2
        ? dict.contact.orbCopiedAgain
        : dict.contact.orbCopied;

  const feedbackText =
    copyStatus === 'copied'
      ? dict.contact.copiedFeedback
      : copyStatus === 'error'
        ? dict.contact.copyErrorFeedback
        : dict.contact.copyPrompt;

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="contact-heading"
      className={styles.contact}
    >
      <div aria-hidden="true" className={styles.archDivider}>
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className={styles.archSvg}>
          <path d="M0,2 Q600,44 1200,2" className={styles.archPath} />
        </svg>
      </div>

      <div className={styles.inner}>
        <div className={styles.topCluster}>
          <div id="contact-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'contact-title',
                  content: (
                    <>
                      {dict.contact.titleRegular}{' '}
                      <span className={styles.headingLight}>{dict.contact.titleLight}</span>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <MagneticButton
            className={styles.copyOrb}
            strength={0.38}
            ariaLabel={dict.contact.orbCopy}
            onClick={() => {
              void handleCopyEmail();
            }}
          >
            <span
              className={styles.orbLabel}
              data-blur={blurring ? 'true' : 'false'}
            >
              {copyStatus === 'copied' ? orbCopiedText : dict.contact.orbCopy}
            </span>
          </MagneticButton>
        </div>

        <p className={styles.lead}>{dict.contact.lead}</p>

        <div className={styles.ctaRow}>
          <a
            href={buildWhatsAppUrl(AUTHOR_PROFILE.whatsappNumber, dict.contact.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappCta}
            data-cursor="visit"
          >
            {dict.contact.whatsappLabel} <span aria-hidden="true">↗</span>
          </a>
          <a href={`mailto:${AUTHOR_PROFILE.email}`} className={styles.directLink} data-cursor="visit">
            {dict.contact.emailLinkLabel}
          </a>
        </div>

        <div className={styles.emailWrap}>
          <button
            type="button"
            className={styles.emailButton}
            data-cursor="copy"
            onClick={() => {
              void handleCopyEmail();
            }}
          >
            {AUTHOR_PROFILE.email}
          </button>

          <div className={styles.feedbackRow} aria-live="polite" aria-atomic="true">
            <span
              className={styles.feedbackText}
              data-state={copyStatus}
              data-blur={blurring ? 'true' : 'false'}
            >
              {feedbackText}
            </span>
          </div>
        </div>

        <div className={styles.steps}>
          <h3 className={styles.stepsHeading}>{dict.contact.stepsHeading}</h3>
          <ol className={styles.stepsList}>
            {dict.contact.steps.map((step, i) => (
              <li key={step.title} className={styles.step}>
                <span aria-hidden="true" className={styles.stepNumber}>
                  {i + 1}
                </span>
                <p>
                  <strong className={styles.stepTitle}>{step.title}.</strong>{' '}
                  <span className={styles.stepDetail}>{step.detail}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <footer className={styles.footerRow}>
        <div className={styles.socialLinks}>
          <a
            href={AUTHOR_PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
            data-cursor="visit"
          >
            {dict.contact.githubLabel} ({AUTHOR_PROFILE.githubHandle}) ↗
          </a>
          <a
            href={AUTHOR_PROFILE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
            data-cursor="visit"
          >
            {dict.contact.instagramLabel} ({AUTHOR_PROFILE.instagramHandle}) ↗
          </a>
        </div>

        <MagneticButton
          className={styles.topButton}
          strength={0.26}
          onClick={() => {
            scrollToSection('hero', reducedMotion);
          }}
        >
          {dict.contact.backToTop} ↑
        </MagneticButton>
      </footer>
    </section>
  );
}
