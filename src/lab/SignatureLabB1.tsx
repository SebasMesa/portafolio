import { useEffect } from 'react';
import { TwoSidedPiece } from '../components/ui/TwoSidedPiece.tsx';
import { BodegaInsideDiagram } from '../components/works/BodegaInsideDiagram.tsx';
import { BodegaOutsideFace } from '../components/works/BodegaOutsideFace.tsx';
import { setActiveChapter } from '../motion/atmosphereStore.ts';
import styles from './SignatureLabB1.module.css';

interface SignatureLabB1Props {
  readonly reducedMotion: boolean;
}

/**
 * Ruta de prueba aislada para Fase B1 (?lab=b1):
 * Valida la firma del sitio (pieza Bodega de dos caras + giro interrumpible + escultura sincronizada uInside)
 * sin alterar aún las secciones existentes.
 */
export function SignatureLabB1({ reducedMotion }: SignatureLabB1Props) {
  useEffect(() => {
    setActiveChapter('works', 'obsidian', 'campus');
  }, []);

  return (
    <main id="main-content" className={styles.labMain}>
      <div className={styles.inner}>
        <header className={styles.labIntro}>
          <p className={styles.labTag}>B1 · Prueba de la firma</p>
          <h1 className={styles.labHeading}>Sólido por dentro, cuidado por fuera</h1>
        </header>

        <TwoSidedPiece
          id="bodega-b1"
          indexLabel="01"
          title="Sistema para bodega de repuestos"
          category="Inventario, facturación y cartera"
          legend="Vista de Sistema para bodega de repuestos"
          outsideLabel="Por fuera"
          insideLabel="Por dentro"
          reducedMotion={reducedMotion}
          enableInitialHint
          outside={
            <BodegaOutsideFace demoUrl="https://sebasmesa.github.io/demo-repuestos/" />
          }
          inside={<BodegaInsideDiagram />}
        />
      </div>
    </main>
  );
}
