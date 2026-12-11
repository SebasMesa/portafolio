import { useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import styles from './SpecularTiltStage.module.css';

interface SpecularTiltStageProps {
  readonly children: ReactNode;
  readonly reducedMotion: boolean;
}

const TILT_SPRING = { stiffness: 220, damping: 24, mass: 0.6 };

/**
 * Escenario interactivo con perspectiva 3D y reflejo especular que sigue el cursor.
 */
export function SpecularTiltStage({ children, reducedMotion }: SpecularTiltStageProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<boolean>(false);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, TILT_SPRING);
  const rotateY = useSpring(rawRy, TILT_SPRING);

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === 'touch' || ref.current === null) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (event.clientY - rect.top) / Math.max(rect.height, 1);

    rawRx.set((0.5 - py) * 5.2);
    rawRy.set((px - 0.5) * 6.4);

    if (glareRef.current !== null) {
      const gx = (px * 100).toFixed(1);
      const gy = (py * 100).toFixed(1);
      glareRef.current.style.background = `radial-gradient(560px circle at ${gx}% ${gy}%, rgba(244,244,240,0.11), transparent 58%)`;
    }
  };

  const handleEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === 'touch') return;
    setHovered(true);
  };

  const handleLeave = () => {
    setHovered(false);
    rawRx.set(0);
    rawRy.set(0);
  };

  return (
    <div className={styles.stageWrap}>
      <motion.div
        ref={ref}
        className={styles.tiltSurface ?? ''}
        data-hover={hovered ? 'true' : 'false'}
        style={reducedMotion ? {} : { rotateX, rotateY }}
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
      >
        <div ref={glareRef} aria-hidden="true" className={styles.glare} />
        {children}
      </motion.div>
    </div>
  );
}
