import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import styles from './MagneticButton.module.css';

interface BaseMagneticProps {
  readonly children: ReactNode;
  readonly className?: string | undefined;
  readonly strength?: number | undefined;
  readonly cursorKind?: 'open' | 'interact' | 'visit' | 'copy' | undefined;
  readonly ariaLabel?: string | undefined;
}

interface MagneticAsButtonProps extends BaseMagneticProps {
  readonly href?: undefined;
  readonly onClick?: (() => void) | undefined;
  readonly type?: 'button' | 'submit' | 'reset' | undefined;
}

interface MagneticAsLinkProps extends BaseMagneticProps {
  readonly href: string;
  readonly target?: string | undefined;
  readonly rel?: string | undefined;
  readonly onClick?: ((event: React.MouseEvent<HTMLAnchorElement>) => void) | undefined;
}

export type MagneticButtonProps = MagneticAsButtonProps | MagneticAsLinkProps;

const SPRING_CONFIG = { stiffness: 260, damping: 18, mass: 0.45 };

/**
 * Elemento magnético de doble capa (exterior 0.34x, interior 0.56x) con física de resorte Apple/Motion.
 * Se activa exclusivamente en punteros finos sin movimiento reducido.
 */
export function MagneticButton(props: MagneticButtonProps) {
  const hostRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const [finePointer, setFinePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return (
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  const outerRawX = useMotionValue(0);
  const outerRawY = useMotionValue(0);
  const innerRawX = useMotionValue(0);
  const innerRawY = useMotionValue(0);

  const outerX = useSpring(outerRawX, SPRING_CONFIG);
  const outerY = useSpring(outerRawY, SPRING_CONFIG);
  const innerX = useSpring(innerRawX, SPRING_CONFIG);
  const innerY = useSpring(innerRawY, SPRING_CONFIG);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mqPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setFinePointer(mqPointer.matches && !mqReduce.matches);
    };
    mqPointer.addEventListener('change', sync);
    mqReduce.addEventListener('change', sync);
    return () => {
      mqPointer.removeEventListener('change', sync);
      mqReduce.removeEventListener('change', sync);
    };
  }, []);

  const strength = props.strength ?? 0.34;

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!finePointer || event.pointerType === 'touch' || hostRef.current === null) return;
    const rect = hostRef.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width * 0.5);
    const dy = event.clientY - (rect.top + rect.height * 0.5);
    outerRawX.set(dx * strength);
    outerRawY.set(dy * strength);
    innerRawX.set(dx * (strength * 0.62));
    innerRawY.set(dy * (strength * 0.62));
  };

  const handlePointerLeave = () => {
    outerRawX.set(0);
    outerRawY.set(0);
    innerRawX.set(0);
    innerRawY.set(0);
  };

  const combinedClass = [styles.magnetic, props.className].filter(Boolean).join(' ');
  const outerStyle = finePointer ? { x: outerX, y: outerY } : {};
  const innerStyle = finePointer ? { x: innerX, y: innerY } : {};
  const innerClass = styles.inner ?? '';

  if (props.href !== undefined) {
    return (
      <motion.a
        ref={(el) => {
          hostRef.current = el;
        }}
        href={props.href}
        {...(props.target !== undefined ? { target: props.target } : {})}
        {...(props.rel !== undefined ? { rel: props.rel } : {})}
        {...(props.ariaLabel !== undefined ? { 'aria-label': props.ariaLabel } : {})}
        {...(props.cursorKind !== undefined ? { 'data-cursor': props.cursorKind } : {})}
        {...(props.onClick !== undefined ? { onClick: props.onClick } : {})}
        className={combinedClass}
        style={outerStyle}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <motion.span className={innerClass} style={innerStyle}>
          {props.children}
        </motion.span>
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={(el) => {
        hostRef.current = el;
      }}
      type={props.type ?? 'button'}
      {...(props.ariaLabel !== undefined ? { 'aria-label': props.ariaLabel } : {})}
      {...(props.cursorKind !== undefined ? { 'data-cursor': props.cursorKind } : {})}
      {...(props.onClick !== undefined ? { onClick: props.onClick } : {})}
      className={combinedClass}
      style={outerStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.span className={innerClass} style={innerStyle}>
        {props.children}
      </motion.span>
    </motion.button>
  );
}
