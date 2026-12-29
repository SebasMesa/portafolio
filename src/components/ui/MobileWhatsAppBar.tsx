import { useEffect, useState } from 'react';
import { AUTHOR_PROFILE } from '../../content/about.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './MobileWhatsAppBar.module.css';

interface MobileWhatsAppBarProps {
  readonly hiddenByOverlay: boolean;
}

/**
 * Botón móvil de WhatsApp al alcance del pulgar:
 * Aparece SOLO cuando el botón principal de la portada salió de pantalla
 * y se oculta automáticamente al entrar a la sección de Contacto.
 */
export function MobileWhatsAppBar({ hiddenByOverlay }: MobileWhatsAppBarProps) {
  const { dict } = useI18n();
  const [heroCtaVisible, setHeroCtaVisible] = useState<boolean>(true);
  const [contactVisible, setContactVisible] = useState<boolean>(false);
  const [scrolledPastTop, setScrolledPastTop] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onScroll = () => {
      setScrolledPastTop(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const heroCta = document.getElementById('hero-whatsapp-cta');
      const contactEl = document.getElementById('contact');

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === heroCta) {
              setHeroCtaVisible(entry.isIntersecting);
            } else if (entry.target === contactEl) {
              setContactVisible(entry.isIntersecting);
            }
          }
        },
        { threshold: 0.05 },
      );

      if (heroCta !== null) observer.observe(heroCta);
      if (contactEl !== null) observer.observe(contactEl);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  const visible = !hiddenByOverlay && scrolledPastTop && !heroCtaVisible && !contactVisible;
  const href = `https://wa.me/${AUTHOR_PROFILE.whatsappNumber}?text=${encodeURIComponent(dict.hero.whatsappDefaultMessage)}`;

  return (
    <div
      className={styles.bar}
      data-visible={visible ? 'true' : 'false'}
      aria-hidden={!visible}
      inert={!visible}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.cta}
      >
        <span>{dict.hero.whatsappCta}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}
