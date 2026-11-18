import * as THREE from 'three';

export interface BoxPartSpec {
  readonly size: readonly [number, number, number];
  readonly offset: readonly [number, number, number];
}

export interface TileWallPartSpec {
  readonly width: number;
  readonly height: number;
  readonly position: readonly [number, number, number];
  readonly rotationY: number;
  readonly tileSize?: number;
}

/**
 * Crea la geometria de un bloque vitreo/ceramico 3D grueso con bisel real (ExtrudeGeometry)
 * centrado en el origen [0, 0, 0] para instanciacion en celosias y tragaluces.
 */
export function createBeveledGlassBlockGeometry(
  width: number,
  height: number,
  depth: number,
  bevelSize = 0.016,
): THREE.BufferGeometry {
  const safeBevel = Math.min(bevelSize, width * 0.18, height * 0.18, depth * 0.35);
  const innerW = Math.max(width - safeBevel * 2, 0.04);
  const innerH = Math.max(height - safeBevel * 2, 0.04);
  const innerD = Math.max(depth - safeBevel * 2, 0.02);

  const hw = innerW * 0.5;
  const hh = innerH * 0.5;
  const r = Math.min(safeBevel * 0.65, hw * 0.25, hh * 0.25);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: innerD,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: safeBevel,
    bevelThickness: safeBevel,
    curveSegments: 2,
  });

  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Fusiona un conjunto pequeno de prismas arquitectonicos (jambas, dinteles, brocales, pilastras)
 * en una sola BufferGeometry no indexada para conservar presupuesto estricto de draw calls.
 */
export function createMergedBoxesGeometry(parts: readonly BoxPartSpec[]): THREE.BufferGeometry {
  const sourceGeometries = parts.map((part) => {
    const geom = new THREE.BoxGeometry(part.size[0], part.size[1], part.size[2]).toNonIndexed();
    geom.translate(part.offset[0], part.offset[1], part.offset[2]);
    return geom;
  });

  const merged = mergeNonIndexedGeometries(sourceGeometries);
  for (const geom of sourceGeometries) {
    geom.dispose();
  }
  return merged;
}

/**
 * Combina muros ortogonales en esquina pre-escalando UV por baldosa metrica (0.40 m)
 * para garantizar 1 unico draw call sin estiramientos ni costuras.
 */
export function createCornerTileWallsGeometry(
  parts: readonly TileWallPartSpec[],
  defaultTileSize = 0.4,
): THREE.BufferGeometry {
  const matrix = new THREE.Matrix4();
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const posVec = new THREE.Vector3();
  const scaleOne = new THREE.Vector3(1, 1, 1);

  const sourceGeometries = parts.map((part) => {
    const tileSize = part.tileSize ?? defaultTileSize;
    const geom = new THREE.PlaneGeometry(part.width, part.height).toNonIndexed();
    const uvAttr = geom.getAttribute('uv');
    if (uvAttr instanceof THREE.BufferAttribute) {
      const uTiles = part.width / tileSize;
      const vTiles = part.height / tileSize;
      for (let i = 0; i < uvAttr.count; i += 1) {
        uvAttr.setXY(i, uvAttr.getX(i) * uTiles, uvAttr.getY(i) * vTiles);
      }
      uvAttr.needsUpdate = true;
    }

    euler.set(0, part.rotationY, 0);
    quat.setFromEuler(euler);
    posVec.set(part.position[0], part.position[1], part.position[2]);
    matrix.compose(posVec, quat, scaleOne);
    geom.applyMatrix4(matrix);
    return geom;
  });

  const merged = mergeNonIndexedGeometries(sourceGeometries);
  for (const geom of sourceGeometries) {
    geom.dispose();
  }
  return merged;
}

function mergeNonIndexedGeometries(geometries: readonly THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVertices = 0;
  for (const geom of geometries) {
    const pos = geom.getAttribute('position');
    if (pos instanceof THREE.BufferAttribute) totalVertices += pos.count;
  }

  const positions = new Float32Array(totalVertices * 3);
  const normals = new Float32Array(totalVertices * 3);
  const uvs = new Float32Array(totalVertices * 2);

  let vOffset = 0;
  for (const geom of geometries) {
    const pos = geom.getAttribute('position');
    const norm = geom.getAttribute('normal');
    const uv = geom.getAttribute('uv');
    if (!(pos instanceof THREE.BufferAttribute)) continue;

    for (let i = 0; i < pos.count; i += 1) {
      const dst3 = (vOffset + i) * 3;
      const dst2 = (vOffset + i) * 2;
      positions[dst3] = pos.getX(i);
      positions[dst3 + 1] = pos.getY(i);
      positions[dst3 + 2] = pos.getZ(i);

      if (norm instanceof THREE.BufferAttribute) {
        normals[dst3] = norm.getX(i);
        normals[dst3 + 1] = norm.getY(i);
        normals[dst3 + 2] = norm.getZ(i);
      }
      if (uv instanceof THREE.BufferAttribute) {
        uvs[dst2] = uv.getX(i);
        uvs[dst2 + 1] = uv.getY(i);
      }
    }

    vOffset += pos.count;
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  out.computeBoundingSphere();
  return out;
}
