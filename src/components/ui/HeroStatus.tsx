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
  // La hora se calcula después de montar, para que el HTML generado no quede con una hora vieja.
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      setTime(formatLocalTime(locale));
    };
    update();
    const id = window.setInterval(update, 20_000);
    return () => {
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
        {locationLabel}
        {time !== '' ? <time className={styles.time}>{time}</time> : null}
      </span>
    </p>
  );
}
