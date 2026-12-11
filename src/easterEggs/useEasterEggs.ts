import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/useI18n.ts';
import { initConsoleGreeting, openTerminal } from './easterEggStore.ts';

const KONAMI_SEQUENCE: readonly string[] = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const SUDO_SEQUENCE = 'sudo';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

/**
 * Listener global silencioso para comandos secretos ("sudo" o código Konami)
 * y saludo único de consola para desarrolladores.
 */
export function useEasterEggs(): void {
  const { locale } = useI18n();
  const localeRef = useRef(locale);
  const konamiIdxRef = useRef(0);
  const wordBufferRef = useRef('');

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    initConsoleGreeting();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableElement(event.target) || isEditableElement(document.activeElement)) return;

      const key = event.key.toLowerCase();

      // Secuencia Konami
      const expectedKey = KONAMI_SEQUENCE[konamiIdxRef.current];
      if (key === expectedKey) {
        konamiIdxRef.current += 1;
        if (konamiIdxRef.current === KONAMI_SEQUENCE.length) {
          konamiIdxRef.current = 0;
          openTerminal(localeRef.current, true);
          return;
        }
      } else {
        konamiIdxRef.current = key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }

      // Palabra clave "sudo"
      if (key.length === 1 && /^[a-z]$/.test(key)) {
        const nextBuffer = (wordBufferRef.current + key).slice(-SUDO_SEQUENCE.length);
        wordBufferRef.current = nextBuffer;
        if (nextBuffer === SUDO_SEQUENCE) {
          wordBufferRef.current = '';
          openTerminal(localeRef.current, true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}
