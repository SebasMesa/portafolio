import { useEffect, useRef, type ReactNode } from 'react';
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
  readonly onClick?: ((event: React.MouseEvent<HTMLAnchorElement>) => void) | undefined;
}

export type MagneticButtonProps = MagneticAsButtonProps | MagneticAsLinkProps;

/**
 * Botón magnético de dos capas (exterior e interior) con un resorte amortiguado.
 * Solo con puntero fino y sin movimiento reducido. Sin dependencias de animación:
 * usa el reloj único de GSAP y escribe transform directo en el DOM.
 */
export function MagneticButton(props: MagneticButtonProps) {
  const hostRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const strength = props.strength ?? 0.34;

  useEffect(() => {
    const host: HTMLElement | null = hostRef.current;
    const inner = innerRef.current;
    if (host === null || inner === null) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches) return;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let active = false;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      tx = (event.clientX - (rect.left + rect.width * 0.5)) * strength;
      ty = (event.clientY - (rect.top + rect.height * 0.5)) * strength;
      if (!active) {
        active = true;
        gsap.ticker.add(tick);
      }
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    const tick = (_t: number, deltaMs: number) => {
      const dt = Math.min(deltaMs, 40) / 1000;
      // Resorte crítico-amortiguado: rígido pero sin rebote exagerado.
      const k = 260;
      const c = 26;
      vx += ((tx - x) * k - vx * c) * dt;
      vy += ((ty - y) * k - vy * c) * dt;
      x += vx * dt;
      y += vy * dt;
      host.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      inner.style.translate = `${(x * 0.62).toFixed(2)}px ${(y * 0.62).toFixed(2)}px`;
      if (tx === 0 && ty === 0 && Math.abs(x) < 0.05 && Math.abs(y) < 0.05 && Math.abs(vx) < 0.05) {
        host.style.translate = '';
        inner.style.translate = '';
        x = 0;
        y = 0;
        vx = 0;
        vy = 0;
        active = false;
        gsap.ticker.remove(tick);
      }
    };

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      gsap.ticker.remove(tick);
    };
  }, [strength]);

  const combinedClass = [styles.magnetic, props.className].filter(Boolean).join(' ');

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
      >
        <span ref={innerRef} className={styles.inner}>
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
    >
      <span ref={innerRef} className={styles.inner}>
        {props.children}
      </span>
    </button>
  );
}
