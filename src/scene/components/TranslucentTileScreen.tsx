import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createBeveledGlassBlockGeometry,
  createMergedBoxesGeometry,
  type BoxPartSpec,
} from '../architecturalGeometry.ts';

interface TranslucentTileScreenProps {
  readonly name?: string;
  readonly position: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly columns: number;
  readonly rows: number;
  readonly blockWidth: number;
  readonly blockHeight: number;
  readonly blockDepth: number;
  readonly mullionThickness?: number;
  readonly frameDepth?: number;
  readonly frameBorder?: number;
  readonly castFrameShadow?: boolean;
  readonly frameMaterial: THREE.Material;
  readonly blockMaterial: THREE.ShaderMaterial;
}

function deterministicHash(index: number): number {
  const s = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Muro-celosia o tragaluz 3D compuesto por bloques vitreos biselados translúcidos (InstancedMesh)
 * alojados dentro de un bastidor arquitectonico profundo de piedra oscura/bronce.
 */
export function TranslucentTileScreen({
  name,
  position,
  rotation = [0, 0, 0],
  columns,
  rows,
  blockWidth,
  blockHeight,
  blockDepth,
  mullionThickness = 0.042,
  frameDepth = 0.24,
  frameBorder = 0.12,
  castFrameShadow = true,
  frameMaterial,
  blockMaterial,
}: TranslucentTileScreenProps) {
  const blocksRef = useRef<THREE.InstancedMesh | null>(null);
  const blockCount = columns * rows;

  const pitchX = blockWidth + mullionThickness;
  const pitchY = blockHeight + mullionThickness;
  const innerW = columns * blockWidth + Math.max(columns - 1, 0) * mullionThickness;
  const innerH = rows * blockHeight + Math.max(rows - 1, 0) * mullionThickness;

  const { blockGeometry, frameGeometry } = useMemo(() => {
    const geom = createBeveledGlassBlockGeometry(blockWidth, blockHeight, blockDepth, 0.016);

    const seedData = new Float32Array(blockCount * 4);
    for (let i = 0; i < blockCount; i += 1) {
      const h1 = deterministicHash(i + 1);
      const h2 = deterministicHash(i * 3 + 17);
      const h3 = deterministicHash(i * 7 + 41);
      seedData[i * 4] = h1;
      seedData[i * 4 + 1] = h2;
      seedData[i * 4 + 2] = 0.45 + h3 * 0.55;
      seedData[i * 4 + 3] = 1.0;
    }
    const attr = new THREE.InstancedBufferAttribute(seedData, 4);
    attr.needsUpdate = true;
    geom.setAttribute('aInstanceData', attr);

    const frameParts: BoxPartSpec[] = [];
    const totalH = innerH + frameBorder * 2;

    // Marco perimetral profundo
    frameParts.push(
      {
        size: [frameBorder, totalH, frameDepth],
        offset: [-innerW * 0.5 - frameBorder * 0.5, 0, 0],
      },
      {
        size: [frameBorder, totalH, frameDepth],
        offset: [innerW * 0.5 + frameBorder * 0.5, 0, 0],
      },
      {
        size: [innerW, frameBorder, frameDepth],
        offset: [0, innerH * 0.5 + frameBorder * 0.5, 0],
      },
      {
        size: [innerW, frameBorder, frameDepth],
        offset: [0, -innerH * 0.5 - frameBorder * 0.5, 0],
      },
    );

    // Parteluces verticales internos
    for (let c = 1; c < columns; c += 1) {
      const x = -innerW * 0.5 + c * blockWidth + (c - 0.5) * mullionThickness;
      frameParts.push({
        size: [mullionThickness + 0.008, innerH, frameDepth * 0.84],
        offset: [x, 0, 0],
      });
    }

    // Travesanos horizontales internos
    for (let r = 1; r < rows; r += 1) {
      const y = -innerH * 0.5 + r * blockHeight + (r - 0.5) * mullionThickness;
      frameParts.push({
        size: [innerW, mullionThickness + 0.008, frameDepth * 0.84],
        offset: [0, y, 0],
      });
    }

    const mergedFrame = createMergedBoxesGeometry(frameParts);

    return {
      blockGeometry: geom,
      frameGeometry: mergedFrame,
    };
  }, [
    blockCount,
    blockDepth,
    blockHeight,
    blockWidth,
    columns,
    frameBorder,
    frameDepth,
    innerH,
    innerW,
    mullionThickness,
    rows,
  ]);

  useLayoutEffect(() => {
    const mesh = blocksRef.current;
    if (!mesh) return;

    const matrix = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const euler = new THREE.Euler();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    let idx = 0;
    for (let r = 0; r < rows; r += 1) {
      const y = -innerH * 0.5 + blockHeight * 0.5 + r * pitchY;
      for (let c = 0; c < columns; c += 1) {
        const x = -innerW * 0.5 + blockWidth * 0.5 + c * pitchX;
        const tiltX = (deterministicHash(idx * 5 + 3) - 0.5) * 0.042; // +-1.2 deg artesanal
        const tiltY = (deterministicHash(idx * 11 + 9) - 0.5) * 0.042;
        const zJitter = (deterministicHash(idx * 13 + 7) - 0.5) * 0.012;

        pos.set(x, y, zJitter);
        euler.set(tiltX, tiltY, 0);
        quat.setFromEuler(euler);
        matrix.compose(pos, quat, scale);
        mesh.setMatrixAt(idx, matrix);
        idx += 1;
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, [blockHeight, blockWidth, columns, innerH, innerW, pitchX, pitchY, rows]);

  useEffect(() => {
    return () => {
      blockGeometry.dispose();
      frameGeometry.dispose();
    };
  }, [blockGeometry, frameGeometry]);

  return (
    <group
      {...(name !== undefined ? { name } : {})}
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      <mesh
        geometry={frameGeometry}
        material={frameMaterial}
        castShadow={castFrameShadow}
        receiveShadow
      />
      <instancedMesh
        ref={blocksRef}
        args={[blockGeometry, blockMaterial, blockCount]}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}
