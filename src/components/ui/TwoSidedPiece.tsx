import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  registerFlippablePiece,
  updateFlippablePieceState,
} from '../../motion/insideCoordinator.ts';
import { FlipSwitch, type PieceFace } from './FlipSwitch.tsx';
import styles from './TwoSidedPiece.module.css';

const HINT_STORAGE_KEY = 'portfolio-v2:flip-hint-shown';
const FLIP_DURATION_MS = 620;
const REDUCED_DURATION_MS = 160;

interface TwoSidedPieceProps {
  readonly id: string;
  readonly indexLabel?: string | undefined;
  readonly title: string;
  readonly category?: string | undefined;
  readonly statusTag?: string | undefined;
  readonly legend: string;
  readonly outsideLabel: string;
  readonly insideLabel: string;
  readonly initialFace?: PieceFace | undefined;
  readonly reducedMotion: boolean;
  readonly enableInitialHint?: boolean | undefined;
  readonly outside: ReactNode;
  readonly inside: ReactNode;
  readonly onFaceChange?: ((face: PieceFace) => void) | undefined;
  readonly onFocusOrHover?: (() => void) | undefined;
  readonly className?: string | undefined;
}

/**
 * Pieza de dos caras ("Sólido por dentro, cuidado por fuera"):
 * - Encabezado fijo fuera del giro (título, categoría y control nunca se voltean).
 * - Giro 3D interrumpible gobernado por CSS (data-cara), 620 ms, scale(0.975) a mitad.
 * - Perspectiva 1800px activa únicamente durante el giro; sin backdrop-filter interno.
 * - Ambas caras en la misma celda Grid (CLS 0); cara oculta con `inert` y visibility: hidden.
 * - Sincroniza `FRAME_INPUT.inside` cuando esta pieza es la más centrada en pantalla.
 */
export function TwoSidedPiece({
  id,
  indexLabel,
  title,
  category,
  statusTag,
  legend,
  outsideLabel,
  insideLabel,
  initialFace = 'outside',
  reducedMotion,
  enableInitialHint = false,
  outside,
  inside,
  onFaceChange,
  onFocusOrHover,
  className,
}: TwoSidedPieceProps) {
  const articleRef = useRef<HTMLElement | null>(null);
  const [userFace, setUserFace] = useState<PieceFace | null>(null);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [midScale, setMidScale] = useState<boolean>(false);
  const [hinting, setHinting] = useState<boolean>(false);

  const face: PieceFace = userFace ?? initialFace;

  const flipEndTimerRef = useRef<number>(0);
  const midScaleTimerRef = useRef<number>(0);
  const hintTimerRef = useRef<number>(0);
  const hasInteractedRef = useRef<boolean>(initialFace === 'inside');

  // Registro con el coordinador de la escultura 3D
  useEffect(() => {
    return registerFlippablePiece(id, () => articleRef.current, face === 'inside');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (face === 'inside') {
      hasInteractedRef.current = true;
    }
    updateFlippablePieceState(id, face === 'inside');
  }, [id, face]);

  // Pista inicial: la primera vez por sesión que la primera pieza queda centrada, se inclina 7° y vuelve
  useEffect(() => {
    if (!enableInitialHint || reducedMotion || hasInteractedRef.current) return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    try {
      if (window.sessionStorage.getItem(HINT_STORAGE_KEY) === '1') return;
    } catch {
      // sessionStorage no disponible
    }

    const node = articleRef.current;
    if (node === null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry === undefined || !entry.isIntersecting || hasInteractedRef.current) return;
        observer.disconnect();
        try {
          window.sessionStorage.setItem(HINT_STORAGE_KEY, '1');
        } catch {
          // ignore
        }
        setHinting(true);
        hintTimerRef.current = window.setTimeout(() => {
          setHinting(false);
          hintTimerRef.current = 0;
        }, 760);
      },
      { threshold: 0.55 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (hintTimerRef.current !== 0) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = 0;
      }
    };
  }, [enableInitialHint, reducedMotion]);

  useEffect(() => {
    return () => {
      if (flipEndTimerRef.current !== 0) window.clearTimeout(flipEndTimerRef.current);
      if (midScaleTimerRef.current !== 0) window.clearTimeout(midScaleTimerRef.current);
      if (hintTimerRef.current !== 0) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const handleFaceChange = useCallback(
    (next: PieceFace) => {
      if (next === face) return;
      hasInteractedRef.current = true;
      if (hintTimerRef.current !== 0) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = 0;
      }
      setHinting(false);

      if (flipEndTimerRef.current !== 0) {
        window.clearTimeout(flipEndTimerRef.current);
        flipEndTimerRef.current = 0;
      }
      if (midScaleTimerRef.current !== 0) {
        window.clearTimeout(midScaleTimerRef.current);
        midScaleTimerRef.current = 0;
      }

      setIsFlipping(true);
      if (!reducedMotion) {
        setMidScale(true);
        midScaleTimerRef.current = window.setTimeout(() => {
          setMidScale(false);
          midScaleTimerRef.current = 0;
        }, 290);
      }

      setUserFace(next);
      onFaceChange?.(next);

      const duration = reducedMotion ? REDUCED_DURATION_MS : FLIP_DURATION_MS;
      flipEndTimerRef.current = window.setTimeout(() => {
        setIsFlipping(false);
        setMidScale(false);
        flipEndTimerRef.current = 0;
      }, duration + 30);
    },
    [face, onFaceChange, reducedMotion],
  );

  const isInside = face === 'inside';
  const showPerspective = !reducedMotion && (isFlipping || hinting);

  return (
    <article
      ref={articleRef}
      id={`piece-${id}`}
      className={[styles.piece, className].filter(Boolean).join(' ')}
      data-cara={face}
      data-flipping={isFlipping ? 'true' : 'false'}
      data-reduced={reducedMotion ? 'true' : 'false'}
      onPointerEnter={onFocusOrHover}
      onFocusCapture={onFocusOrHover}
    >
      <header className={styles.header}>
        <div className={styles.titleCluster}>
          {indexLabel !== undefined ? (
            <span className={styles.indexLabel}>{indexLabel}</span>
          ) : null}
          <div className={styles.headingGroup}>
            <div className={styles.titleRow}>
              <h3 className={styles.title}>{title}</h3>
              {statusTag !== undefined ? (
                <span className={styles.statusTag}>{statusTag}</span>
              ) : null}
            </div>
            {category !== undefined ? (
              <p className={styles.category}>{category}</p>
            ) : null}
          </div>
        </div>

        <FlipSwitch
          value={face}
          onChange={handleFaceChange}
          legend={legend}
          outsideLabel={outsideLabel}
          insideLabel={insideLabel}
        />
      </header>

      <div
        className={styles.stage}
        data-perspective={showPerspective ? 'true' : 'false'}
      >
        <div
          className={styles.scaleRig}
          data-midscale={midScale ? 'true' : 'false'}
        >
          <div
            className={styles.card}
            data-cara={face}
            data-hint={hinting ? 'true' : 'false'}
            data-reduced={reducedMotion ? 'true' : 'false'}
          >
            <div
              className={[styles.face, styles.front].join(' ')}
              data-hidden={isInside && !isFlipping ? 'true' : 'false'}
              data-active={!isInside ? 'true' : 'false'}
              inert={isInside}
              aria-hidden={isInside}
            >
              {outside}
            </div>

            <div
              className={[styles.face, styles.back].join(' ')}
              data-hidden={!isInside && !isFlipping ? 'true' : 'false'}
              data-active={isInside ? 'true' : 'false'}
              inert={!isInside}
              aria-hidden={!isInside}
            >
              {inside}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
