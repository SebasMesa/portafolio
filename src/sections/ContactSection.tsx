import { useEffect, useRef, useState } from 'react';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { SiteXrayPiece } from '../components/ui/SiteXrayPiece.tsx';
import { AUTHOR_PROFILE } from '../content/about.ts';
import { recordCopyStreak } from '../easterEggs/easterEggStore.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { scrollToSection } from '../motion/scrollRuntime.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './ContactSection.module.css';

type CopyStatus = 'idle' | 'copied' | 'error';

/**
 * Sección 4.7 (Contacto con generador de mensaje WhatsApp editable + correo + GitHub sin Instagram)
 * y Sección 4.8 (El cierre: voltear esta página para ver telemetría real medida en el dispositivo).
 */
export function ContactSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const streakRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const [copyStreak, setCopyStreak] = useState<number>(0);
  const [blurring, setBlurring] = useState<boolean>(false);

  const [selectedNeedIdx, setSelectedNeedIdx] = useState<number>(1);
  const [customMessage, setCustomMessage] = useState<string | null>(null);

  const selectedOption =
    dict.contact.whatsappNeeds[selectedNeedIdx] ?? dict.contact.whatsappNeeds[0];
  const messageText = customMessage ?? selectedOption?.template ?? '';

  useEffect(() => {
    const root = rootRef.current;
    if (root === null || reducedMotion || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHeadingVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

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

  const whatsappUrl = `https://wa.me/${AUTHOR_PROFILE.whatsappNumber}?text=${encodeURIComponent(messageText)}`;

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="contact-heading"
      className={styles.contact}
    >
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
            strength={0.32}
            ariaLabel={dict.contact.orbCopy}
            onClick={() => {
              void handleCopyEmail();
            }}
          >
            <span className={styles.orbLabel} data-blur={blurring ? 'true' : 'false'}>
              {copyStatus === 'copied' ? orbCopiedText : dict.contact.orbCopy}
            </span>
          </MagneticButton>
        </div>

        {/* Ayuda para iniciar conversación por WhatsApp (el sitio no envía ni guarda nada) */}
        <div className={styles.whatsappComposer}>
          <fieldset className={styles.needsFieldset}>
            <legend className={styles.needsLegend}>{dict.contact.needPrompt}</legend>
            <div className={styles.needsRow}>
              {dict.contact.whatsappNeeds.map((option, idx) => {
                const isSelected = idx === selectedNeedIdx;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={styles.needBtn}
                    data-active={isSelected ? 'true' : 'false'}
                    onClick={() => {
                      setSelectedNeedIdx(idx);
                      setCustomMessage(null);
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className={styles.messageField}>
            <label htmlFor="contact-whatsapp-message" className={styles.messageLabel}>
              {dict.contact.messageFieldLabel}
            </label>
            <textarea
              id="contact-whatsapp-message"
              rows={3}
              value={messageText}
              onChange={(event) => {
                setCustomMessage(event.target.value);
              }}
              className={styles.messageTextarea}
            />
          </div>

          <div className={styles.whatsappFooter}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappPrimaryBtn}
              data-cursor="visit"
            >
              <span>{dict.contact.openWhatsappCta}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <p className={styles.privacyNote}>{dict.contact.privacyNote}</p>
          </div>
        </div>

        {/* Correo con copiar y enviar */}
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

          <div className={styles.directLinks}>
            <a
              href={`mailto:${AUTHOR_PROFILE.email}`}
              className={styles.directLink}
              data-cursor="visit"
            >
              {dict.contact.emailLinkLabel} ↗
            </a>
            <button
              type="button"
              className={styles.directLink}
              data-cursor="copy"
              onClick={() => {
                void handleCopyEmail();
              }}
            >
              {copyStatus === 'copied' ? orbCopiedText : dict.contact.orbCopy}
            </button>
          </div>
        </div>

        {/* Sección 4.8: Última pieza con el mismo control "Por fuera | Por dentro": esta página */}
        <SiteXrayPiece reducedMotion={reducedMotion} />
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
            href={AUTHOR_PROFILE.portfolioRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
            data-cursor="visit"
          >
            {dict.xray.sourceCodeCta} ↗
          </a>
        </div>

        <MagneticButton
          className={styles.topButton}
          strength={0.22}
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
