import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { gsap } from 'gsap';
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
  readonly onClick?: ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
}

export type MagneticButtonProps = MagneticAsButtonProps | MagneticAsLinkProps;

/**
 * Botón magnético sin dependencia de motion/react (usa GSAP quickTo en puntero fino + CSS :active).
 * SSR-safe: no lee `window` durante el render inicial.
 */
export function MagneticButton(props: MagneticButtonProps) {
  const hostRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const finePointerRef = useRef<boolean>(false);
  const quickRef = useRef<{
    ox: gsap.QuickToFunc;
    oy: gsap.QuickToFunc;
    ix: gsap.QuickToFunc;
    iy: gsap.QuickToFunc;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mqPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      finePointerRef.current = mqPointer.matches && !mqReduce.matches;
    };
    sync();

    if (hostRef.current !== null && innerRef.current !== null) {
      quickRef.current = {
        ox: gsap.quickTo(hostRef.current, 'x', { duration: 0.34, ease: 'power3.out' }),
        oy: gsap.quickTo(hostRef.current, 'y', { duration: 0.34, ease: 'power3.out' }),
        ix: gsap.quickTo(innerRef.current, 'x', { duration: 0.34, ease: 'power3.out' }),
        iy: gsap.quickTo(innerRef.current, 'y', { duration: 0.34, ease: 'power3.out' }),
      };
    }

    mqPointer.addEventListener('change', sync);
    mqReduce.addEventListener('change', sync);
    return () => {
      mqPointer.removeEventListener('change', sync);
      mqReduce.removeEventListener('change', sync);
      quickRef.current = null;
    };
  }, []);

  const strength = props.strength ?? 0.3;

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!finePointerRef.current || event.pointerType === 'touch') return;
    const host = hostRef.current;
    const quick = quickRef.current;
    if (host === null || quick === null) return;
    const rect = host.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width * 0.5);
    const dy = event.clientY - (rect.top + rect.height * 0.5);
    quick.ox(dx * strength);
    quick.oy(dy * strength);
    quick.ix(dx * (strength * 0.58));
    quick.iy(dy * (strength * 0.58));
  };

  const handlePointerLeave = () => {
    const quick = quickRef.current;
    if (quick === null) return;
    quick.ox(0);
    quick.oy(0);
    quick.ix(0);
    quick.iy(0);
  };

  const combinedClass = [styles.magnetic, props.className].filter(Boolean).join(' ');
  const innerClass = styles.inner ?? '';

  if (props.href !== undefined) {
    return (
      <a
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
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span ref={innerRef} className={innerClass}>
          {props.children}
        </span>
      </a>
    );
  }

  return (
    <button
      ref={(el) => {
        hostRef.current = el;
      }}
      type={props.type ?? 'button'}
      {...(props.ariaLabel !== undefined ? { 'aria-label': props.ariaLabel } : {})}
      {...(props.cursorKind !== undefined ? { 'data-cursor': props.cursorKind } : {})}
      {...(props.onClick !== undefined ? { onClick: props.onClick } : {})}
      className={combinedClass}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <span ref={innerRef} className={innerClass}>
        {props.children}
      </span>
    </button>
  );
}
