import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './ScrollScrubText.module.css';

gsap.registerPlugin(ScrollTrigger);

interface ScrollScrubTextProps {
  readonly text: string;
  readonly reducedMotion: boolean;
  readonly className?: string | undefined;
}

/**
 * Texto que se ilumina palabra por palabra al desplazarse (GSAP scrub).
 * Sin JavaScript se ve completo; el mínimo de opacidad (0.5) mantiene el contraste de texto grande.
 */
export function ScrollScrubText({ text, reducedMotion, className }: ScrollScrubTextProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const words = text.split(' ');

  useGSAP(
    () => {
      const container = containerRef.current;
      if (container === null || reducedMotion) return;

      const wordEls = gsap.utils.toArray<HTMLElement>('[data-scrub-word]');
      if (wordEls.length === 0) return;

      gsap.fromTo(
        wordEls,
        { opacity: 0.5 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 84%',
            end: 'top 32%',
            scrub: 0.55,
          },
        },
      );
    },
    { scope: containerRef, dependencies: [text, reducedMotion] },
  );

  const classes = [styles.scrubText, className].filter(Boolean).join(' ');

  return (
    <p ref={containerRef} className={classes}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => (
        <span
          key={`${String(index)}-${word}`}
          aria-hidden="true"
          data-scrub-word
          className={styles.word}
        >
          {word}
        </span>
      ))}
    </p>
  );
}
