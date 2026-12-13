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

/** Línea de estado sobre el nombre: disponibilidad + hora local de Medellín. */
export function HeroStatus({ availability, locationLabel, locale, revealReady }: HeroStatusProps) {
  const [, setTick] = useState<number>(0);
  const time = formatLocalTime(locale);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((n) => n + 1);
    }, 20_000);
    return () => {
      window.clearInterval(id);
    };
  }, []);

  return (
    <p className={styles.status} data-ready={revealReady ? 'true' : 'false'}>
      <span className={styles.availability}>
        <span aria-hidden="true" className={styles.pulse} />
        {availability}
      </span>
      <span aria-hidden="true" className={styles.sep} />
      <span className={styles.where}>
        {locationLabel}
        {time !== '' ? <time className={styles.time}>{time}</time> : null}
      </span>
    </p>
  );
}
