import { useEffect, useState } from 'react';
import styles from './HeroStatus.module.css';

interface HeroStatusProps {
  readonly availability: string;
  readonly locationLabel: string;
  readonly locale: 'es' | 'en';
  readonly revealReady: boolean;
}

function formatLocalTime(locale: 'es' | 'en'): string {
  try {
    return new Intl.DateTimeFormat(locale === 'es' ? 'es-CO' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Bogota',
    }).format(new Date());
  } catch {
    return '';
  }
}

/**
 * Línea de estado: disponibilidad + Medellín + hora local.
 * SSR-safe: la hora de Medellín se calcula tras montar en cliente para evitar warnings de hidratación.
 */
export function HeroStatus({ availability, locationLabel, locale, revealReady }: HeroStatusProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      setTime(formatLocalTime(locale));
    };
    const rafId = window.requestAnimationFrame(update);
    const id = window.setInterval(update, 20_000);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(id);
    };
  }, [locale]);

  return (
    <p className={styles.status} data-ready={revealReady ? 'true' : 'false'}>
      <span className={styles.availability}>
        <span aria-hidden="true" className={styles.pulse} />
        {availability}
      </span>
      <span aria-hidden="true" className={styles.sep} />
      <span className={styles.where}>
        <span>{locationLabel}</span>
        <time className={styles.time} aria-hidden={time === ''}>
          {time !== '' ? time : '\u00A0'}
        </time>
      </span>
    </p>
  );
}
