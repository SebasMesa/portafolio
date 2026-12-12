import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS } from '../content/projects.ts';
import { AUTHOR_PROFILE } from '../content/about.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { pauseScroll, resumeScroll } from '../motion/scrollRuntime.ts';
import {
  TOTAL_EASTER_EGGS,
  closeTerminal,
  resetEasterEggs,
  toggleOverdrive,
  toggleWireframe,
  triggerGravityPulse,
  useEasterEggState,
} from './easterEggStore.ts';
import styles from './SecretTerminal.module.css';

interface SecretTerminalProps {
  readonly reducedMotion: boolean;
  readonly onOpenWork: (slug: string) => void;
}

interface LogEntry {
  readonly id: number;
  readonly prompt?: string;
  readonly lines: readonly string[];
}

/**
 * Consola oculta para desarrolladores que descubren Konami o escriben "sudo".
 * Permanece completamente invisible hasta ser descubierta.
 */
export function SecretTerminal({ reducedMotion, onOpenWork }: SecretTerminalProps) {
  const { locale } = useI18n();
  const { terminalOpen, wireframe, overdrive, discovered } = useEasterEggState();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logBodyRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<readonly LogEntry[]>(() => [
    {
      id: 0,
      lines: [
        'Sebastian Mesa · Dev Shell (WebGL2 GLSL 300 ES)',
        locale === 'es'
          ? 'Escribe "help" para ver los comandos disponibles.'
          : 'Type "help" to list available commands.',
      ],
    },
  ]);

  useEffect(() => {
    if (!terminalOpen) return;
    pauseScroll();
    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeTerminal();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKey);
      resumeScroll();
    };
  }, [terminalOpen]);

  useEffect(() => {
    if (logBodyRef.current !== null) {
      logBodyRef.current.scrollTop = logBodyRef.current.scrollHeight;
    }
  }, [history]);

  const appendLog = (promptText: string, lines: readonly string[]) => {
    seqRef.current += 1;
    const id = seqRef.current;
    setHistory((prev) => [...prev, { id, prompt: promptText, lines }]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const cmd = trimmed.toLowerCase();
    if (cmd.length === 0) return;

    if (cmd === 'clear') {
      setHistory([]);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      closeTerminal();
      return;
    }

    if (cmd === 'help') {
      appendLog(trimmed, [
        'help          : ' + (locale === 'es' ? 'lista de comandos' : 'command list'),
        'whoami        : ' + (locale === 'es' ? 'perfil y contacto' : 'author profile'),
        'projects      : ' + (locale === 'es' ? 'proyectos publicados' : 'published projects'),
        'open <slug>   : open campus | open bonco',
        'wireframe     : ' + (locale === 'es' ? 'alterna malla 3D' : 'toggle 3D wireframe'),
        'overdrive     : ' + (locale === 'es' ? 'alterna prisma 3D' : 'toggle 3D prism mode'),
        'pulse         : ' + (locale === 'es' ? 'pulso en escultura 3D' : 'trigger 3D wave pulse'),
        'secrets       : ' + (locale === 'es' ? 'progreso oculto' : 'discovered secrets'),
        'reset         : ' + (locale === 'es' ? 'restaurar shader' : 'reset visual modes'),
        'clear / exit  : ' + (locale === 'es' ? 'limpiar o cerrar' : 'clear log or close'),
      ]);
      return;
    }

    if (cmd === 'whoami') {
      appendLog(trimmed, [
        `${AUTHOR_PROFILE.name} · Desarrollador Full Stack`,
        'Medellín, Colombia · Freelance / Full-time',
        `Email: ${AUTHOR_PROFILE.email}`,
        `GitHub: ${AUTHOR_PROFILE.githubHandle} (${AUTHOR_PROFILE.githubUrl})`,
      ]);
      return;
    }

    if (cmd === 'projects') {
      appendLog(
        trimmed,
        PROJECTS.map(
          (p, i) =>
            `${String(i + 1).padStart(2, '0')} ${p.title} [${p.slug}] : ${p.stack.join(' · ')}`,
        ),
      );
      return;
    }

    if (cmd === 'open campus' || cmd === 'open bonco') {
      const slug = cmd.replace('open ', '');
      appendLog(trimmed, [
        locale === 'es' ? `Abriendo ${slug}...` : `Opening ${slug}...`,
      ]);
      closeTerminal();
      onOpenWork(slug);
      return;
    }

    if (cmd === 'wireframe') {
      const active = toggleWireframe(locale);
      appendLog(trimmed, [
        `wireframe = ${active ? 'ON' : 'OFF'}`,
      ]);
      return;
    }

    if (cmd === 'overdrive') {
      const active = toggleOverdrive(locale);
      appendLog(trimmed, [
        `overdrive = ${active ? 'ON' : 'OFF'}`,
      ]);
      return;
    }

    if (cmd === 'pulse') {
      triggerGravityPulse(locale);
      appendLog(trimmed, [
        locale === 'es' ? 'Onda gravitacional enviada al shader 3D.' : 'Wave sent to 3D shader.',
      ]);
      return;
    }

    if (cmd === 'secrets') {
      appendLog(trimmed, [
        `${locale === 'es' ? 'Descubiertos' : 'Discovered'}: ${String(discovered.length)}/${String(TOTAL_EASTER_EGGS)} [${discovered.join(', ') || '-'}]`,
        `wireframe=${String(wireframe)} overdrive=${String(overdrive)}`,
      ]);
      return;
    }

    if (cmd === 'reset') {
      resetEasterEggs(locale, true);
      appendLog(trimmed, [
        locale === 'es' ? 'Estados del shader restaurados.' : 'Shader states reset.',
      ]);
      return;
    }

    appendLog(trimmed, [
      locale === 'es'
        ? `Comando no reconocido: "${trimmed}". Escribe "help".`
        : `Unknown command: "${trimmed}". Type "help".`,
    ]);
  };

  return (
    <AnimatePresence>
      {terminalOpen ? (
        <motion.div
          key="secret-terminal-backdrop"
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeTerminal();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Dev Shell"
            className={styles.window}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
          >
            <div className={styles.titleBar}>
              <span className={styles.titleLabel}>
                <span aria-hidden="true" className={styles.led} />
                <span>sebas@portfolio:~/webgl2</span>
              </span>

              <div className={styles.titleMeta}>
                <span>
                  {discovered.length}/{TOTAL_EASTER_EGGS}
                </span>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={closeTerminal}
                >
                  ESC
                </button>
              </div>
            </div>

            <div ref={logBodyRef} className={styles.logBody}>
              {history.map((entry) => (
                <div key={entry.id} className={styles.logGroup}>
                  {entry.prompt !== undefined ? (
                    <div className={styles.promptLine}>
                      <span className={styles.promptSymbol}>$</span>
                      <span>{entry.prompt}</span>
                    </div>
                  ) : null}
                  {entry.lines.map((line, idx) => (
                    <div key={`${String(entry.id)}-${String(idx)}`} className={styles.outputLine}>
                      {line}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <form
              className={styles.inputRow}
              onSubmit={(event) => {
                event.preventDefault();
                runCommand(command);
                setCommand('');
              }}
            >
              <label htmlFor="secret-shell-input" className={styles.promptSymbol}>
                $
              </label>
              <input
                id="secret-shell-input"
                ref={inputRef}
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={command}
                placeholder="help"
                className={styles.input}
                onChange={(event) => {
                  setCommand(event.target.value);
                }}
              />
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
