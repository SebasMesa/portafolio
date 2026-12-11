import type { CSSProperties, ReactNode } from 'react';
import styles from './KineticHeadline.module.css';

export interface HeadlineLine {
  readonly key: string;
  readonly content: ReactNode;
  readonly className?: string | undefined;
}

interface KineticHeadlineProps {
  readonly as?: 'h1' | 'h2' | 'h3';
  readonly lines: readonly HeadlineLine[];
  readonly visible: boolean;
  readonly className?: string | undefined;
}

// Stagger orgánico no uniforme (choreograph skill: gaps decrecientes)
const LINE_DELAYS_MS = [0, 65, 115, 155, 185] as const;

export function KineticHeadline({
  as = 'h2',
  lines,
  visible,
  className = '',
}: KineticHeadlineProps) {
  const Tag = as;
  const rootClasses = [className, visible ? styles.visible : undefined]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={rootClasses}>
      {lines.map((line, index) => {
        const delayMs = LINE_DELAYS_MS[index] ?? 185;
        const inlineStyle = {
          '--line-delay': `${String(delayMs)}ms`,
        } as CSSProperties;
        const lineClasses = [styles.lineInner, line.className]
          .filter(Boolean)
          .join(' ');

        return (
          <span key={line.key} className={styles.lineMask}>
            <span className={lineClasses} style={inlineStyle}>
              {line.content}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
