import { gsap } from 'gsap/gsap-core';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { PavilionLayout } from '../scene/galleryLayout.ts';
import { computeTargetScrollTopPx, setDollyState, updateScrollFrame } from './scrollStore.ts';

// Provee gsap.utils.checkPrefix cuando se omite CSSPlugin para mantener el chunk <= 45 KB gzip
const gsapUtilsCompat = gsap.utils as unknown as Record<string, unknown>;
if (typeof gsapUtilsCompat['checkPrefix'] !== 'function') {
  gsapUtilsCompat['checkPrefix'] = (property: string): string => {
    if (typeof document === 'undefined') return property;
    const style = document.documentElement.style;
    if (property in style) return property;
    const capitalized = property.charAt(0).toUpperCase() + property.slice(1);
    for (const prefix of ['Webkit', 'Moz', 'ms', 'O']) {
      const prefixed = `${prefix}${capitalized}`;
      if (prefixed in style) return prefixed;
    }
    return property;
  };
}

gsap.registerPlugin(ScrollTrigger);

export interface ScrollRuntimeController {
  readonly scrollToProgress: (progress: number, immediate?: boolean) => void;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly tweenDolly: (
    targetSlug: string | null,
    targetBlend: number,
    durationSec: number,
    onComplete?: () => void,
  ) => void;
  readonly refresh: () => void;
  readonly destroy: () => void;
}

export interface InitScrollRuntimeOptions {
  readonly triggerElement: HTMLElement;
  readonly layout: PavilionLayout;
  readonly reducedMotion: boolean;
  readonly baseSunElevationDeg: number;
}

/**
 * Inicializacion diferida de Lenis + GSAP ScrollTrigger sobre un unico gsap.ticker.
 * Se carga dinamicamente tras el primer paint para mantener el arranque inicial <= 75 KB gzip.
 */
export function initScrollRuntime(
  options: InitScrollRuntimeOptions,
): ScrollRuntimeController {
  const { triggerElement, layout, reducedMotion, baseSunElevationDeg } = options;

  let currentVelocity = 0;
  let destroyed = false;
  let paused = false;
  let activeDollySlug: string | null = null;
  const dollyProxy = { value: 0 };

  const lenis = reducedMotion
    ? null
    : new Lenis({
        lerp: 0.068,
        smoothWheel: true,
        wheelMultiplier: 0.92,
      });

  const syncProgress = (progress: number, velocity: number, forceSync = false): void => {
    if (destroyed || (paused && !forceSync)) return;
    updateScrollFrame(layout, progress, velocity, reducedMotion, baseSunElevationDeg);
  };

  if (lenis) {
    lenis.on('scroll', (instance: Lenis) => {
      currentVelocity = instance.velocity;
      ScrollTrigger.update();
    });
  }

  const trigger = ScrollTrigger.create({
    trigger: triggerElement,
    start: 'top top',
    end: 'bottom bottom',
    scrub: false,
    onUpdate: (self) => {
      syncProgress(self.progress, lenis ? currentVelocity : 0);
    },
  });

  const onTicker = (timeSec: number): void => {
    if (lenis) {
      lenis.raf(timeSec * 1000);
      currentVelocity *= 0.9;
    }
  };

  if (lenis) {
    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);
  }

  const onNativeScrollReduced = (): void => {
    if (!reducedMotion) return;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1,
    );
    syncProgress(window.scrollY / maxScroll, 0);
  };

  if (reducedMotion) {
    window.addEventListener('scroll', onNativeScrollReduced, { passive: true });
    onNativeScrollReduced();
  } else {
    syncProgress(trigger.progress, 0);
  }

  const scrollToProgress = (targetProgress: number, immediate = false): void => {
    const topPx = computeTargetScrollTopPx(targetProgress);
    if (lenis && !reducedMotion && !immediate) {
      lenis.scrollTo(topPx, {
        duration: 1.35,
      });
      return;
    }
    if (lenis && immediate) {
      lenis.scrollTo(topPx, { immediate: true, force: true });
    }
    window.scrollTo({ top: topPx, behavior: 'auto' });
    syncProgress(targetProgress, 0, immediate);
  };

  const pause = (): void => {
    paused = true;
    currentVelocity = 0;
    lenis?.stop();
  };

  const resume = (): void => {
    paused = false;
    lenis?.start();
    ScrollTrigger.refresh();
  };

  const tweenDolly = (
    targetSlug: string | null,
    targetBlend: number,
    durationSec: number,
    onComplete?: () => void,
  ): void => {
    if (destroyed) return;
    gsap.killTweensOf(dollyProxy);
    if (targetSlug !== null) {
      activeDollySlug = targetSlug;
    }

    if (reducedMotion || durationSec <= 0) {
      dollyProxy.value = targetBlend;
      if (targetBlend <= 0) {
        activeDollySlug = null;
        setDollyState(null, 0);
      } else {
        setDollyState(activeDollySlug, targetBlend);
      }
      onComplete?.();
      return;
    }

    gsap.to(dollyProxy, {
      value: targetBlend,
      duration: durationSec,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (!destroyed) {
          setDollyState(activeDollySlug, dollyProxy.value);
        }
      },
      onComplete: () => {
        if (destroyed) return;
        if (targetBlend <= 0) {
          activeDollySlug = null;
          setDollyState(null, 0);
        } else {
          setDollyState(activeDollySlug, targetBlend);
        }
        onComplete?.();
      },
    });
  };

  const refresh = (): void => {
    ScrollTrigger.refresh();
  };

  const destroy = (): void => {
    destroyed = true;
    gsap.killTweensOf(dollyProxy);
    setDollyState(null, 0);
    trigger.kill();
    if (lenis) {
      gsap.ticker.remove(onTicker);
      lenis.destroy();
    }
    if (reducedMotion) {
      window.removeEventListener('scroll', onNativeScrollReduced);
    }
  };

  return {
    scrollToProgress,
    pause,
    resume,
    tweenDolly,
    refresh,
    destroy,
  };
}
