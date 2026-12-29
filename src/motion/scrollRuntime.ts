import type LenisType from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FRAME_INPUT } from './atmosphereStore.ts';

gsap.registerPlugin(ScrollTrigger);

export type RenderTickCallback = (elapsedSec: number, dtSec: number) => void;

let lenisInstance: LenisType | null = null;
let renderCallback: RenderTickCallback | null = null;
let heroTitleCallback: RenderTickCallback | null = null;
let cursorTickCallback: RenderTickCallback | null = null;
let tickerActive = false;
let lastPointerX = 0.5;
let lastPointerY = 0.5;
let hasPointerSample = false;
let lastTickTimeSec = 0;

function onTicker(timeSec: number): void {
  const dtSec =
    lastTickTimeSec > 0 ? Math.min(Math.max(timeSec - lastTickTimeSec, 0.001), 0.05) : 0.016;
  lastTickTimeSec = timeSec;

  if (lenisInstance !== null) {
    lenisInstance.raf(performance.now());
  }

  // Amortigua velocidad del puntero y scroll sin asignaciones
  const damping = Math.exp(-dtSec * 8.5);
  FRAME_INPUT.pointerVx *= damping;
  FRAME_INPUT.pointerVy *= damping;
  FRAME_INPUT.scrollVelocity *= Math.exp(-dtSec * 6.0);
  FRAME_INPUT.easterPulse *= Math.exp(-dtSec * 2.2);

  if (renderCallback !== null) {
    renderCallback(timeSec, dtSec);
  }
  if (heroTitleCallback !== null) {
    heroTitleCallback(timeSec, dtSec);
  }
  if (cursorTickCallback !== null) {
    cursorTickCallback(timeSec, dtSec);
  }
}

function onPointerMove(event: PointerEvent): void {
  if (event.pointerType === 'touch') return;
  const w = Math.max(window.innerWidth, 1);
  const h = Math.max(window.innerHeight, 1);
  const nx = Math.min(Math.max(event.clientX / w, 0), 1);
  const ny = Math.min(Math.max(event.clientY / h, 0), 1);

  if (!hasPointerSample) {
    lastPointerX = nx;
    lastPointerY = ny;
    hasPointerSample = true;
  }

  const dx = nx - lastPointerX;
  const dy = ny - lastPointerY;
  lastPointerX = nx;
  lastPointerY = ny;

  FRAME_INPUT.pointerX = nx;
  FRAME_INPUT.pointerY = ny;
  FRAME_INPUT.pointerVx = Math.min(Math.max(dx * 22, -2.2), 2.2);
  FRAME_INPUT.pointerVy = Math.min(Math.max(dy * 22, -2.2), 2.2);
  FRAME_INPUT.pointerActive = true;
}

function onPointerLeave(): void {
  FRAME_INPUT.pointerActive = false;
}

function onNativeScroll(): void {
  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    1,
  );
  FRAME_INPUT.scrollY = window.scrollY;
  FRAME_INPUT.scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  ScrollTrigger.update();
}

function isFineDesktopPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(pointer: coarse)').matches &&
    window.innerWidth >= 900
  );
}

/**
 * Inicializa el reloj único rAF del sitio (`gsap.ticker`).
 * En pantallas táctiles o menores de 900 px, Lenis queda apagado (desplazamiento nativo)
 * y solo se carga de forma diferida en escritorios con puntero fino.
 */
export function startScrollRuntime(reducedMotion: boolean): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  let disposed = false;

  if (!reducedMotion && isFineDesktopPointer() && lenisInstance === null) {
    void import('lenis').then(({ default: Lenis }) => {
      if (disposed || lenisInstance !== null) return;
      const lenis = new Lenis({
        autoRaf: false,
        lerp: 0.095,
        smoothWheel: true,
      });

      lenis.on('scroll', (instance: LenisType) => {
        FRAME_INPUT.scrollY = instance.scroll;
        FRAME_INPUT.scrollProgress = instance.progress;
        FRAME_INPUT.scrollVelocity = Math.min(Math.max(instance.velocity * 0.05, -2), 2);
        ScrollTrigger.update();
      });

      lenisInstance = lenis;
    });
  }

  window.addEventListener('scroll', onNativeScroll, { passive: true });
  onNativeScroll();

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave);

  if (!tickerActive) {
    lastTickTimeSec = 0;
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(onTicker);
    tickerActive = true;
  }

  return () => {
    disposed = true;
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('scroll', onNativeScroll);

    if (tickerActive) {
      gsap.ticker.remove(onTicker);
      tickerActive = false;
    }

    if (lenisInstance !== null) {
      lenisInstance.destroy();
      lenisInstance = null;
    }
  };
}

export function registerWebGLRenderCallback(callback: RenderTickCallback | null): void {
  renderCallback = callback;
}

export function registerHeroTitleCallback(callback: RenderTickCallback | null): void {
  heroTitleCallback = callback;
}

export function registerCursorTickCallback(callback: RenderTickCallback | null): void {
  cursorTickCallback = callback;
}

export function pauseScroll(): void {
  if (lenisInstance !== null) {
    lenisInstance.stop();
  }
}

export function resumeScroll(): void {
  if (lenisInstance !== null) {
    lenisInstance.start();
  }
}

export function scrollToSection(sectionId: string, reducedMotion: boolean): void {
  const target = document.getElementById(sectionId);
  if (target === null) return;

  if (reducedMotion || lenisInstance === null) {
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    return;
  }

  lenisInstance.scrollTo(target, {
    duration: 1.0,
    easing: (t: number) => 1 - Math.pow(1 - t, 4),
  });
}

export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh();
}
