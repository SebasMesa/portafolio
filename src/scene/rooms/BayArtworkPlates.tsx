import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { PaletteDefinition } from '../../config/theme.config.ts';
import type { Locale } from '../../i18n/types.ts';
import { BAY_MEDIA_CATALOG, type BayArchitecturalPlaqueSpec } from '../bayMediaCatalog.ts';
import {
  resolveScrollStateFromProgress,
  type PavilionLayout,
  type ProjectBayLayout,
} from '../galleryLayout.ts';
import { getScrollFrameState } from '../../scroll/scrollStore.ts';

interface BayArtworkPlatesProps {
  readonly layout: PavilionLayout;
  readonly palette: PaletteDefinition;
  readonly locale: Locale;
}

const BAY_ARTWORK_VERT = `
out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const BAY_ARTWORK_FRAG = `
precision highp float;

uniform sampler2D uMap;
uniform vec3 uSunColor;
uniform vec3 uMortarColor;
uniform vec3 uDuskGlowColor;
uniform float uDuskFactor;
uniform float uOpacity;
uniform float uWarmHighlightDamp;

in vec2 vUv;
out vec4 fragColor;

vec3 linearToSrgbOut(vec3 c) {
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

void main() {
  vec4 tex = texture(uMap, vUv);
  float topAo = mix(0.90, 1.0, smoothstep(0.0, 0.16, 1.0 - vUv.y));
  float bottomAo = mix(0.95, 1.0, smoothstep(0.0, 0.10, vUv.y));
  float borderDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float edgeMask = smoothstep(0.0, 0.012, borderDist);

  // Atenuacion calibrada para evitar blancos quemados bajo la luz del pabellon
  vec3 dampedRgb = mix(tex.rgb, min(tex.rgb, vec3(0.91)) * vec3(0.98, 0.96, 0.92), uWarmHighlightDamp);
  vec3 sunMod = mix(vec3(0.96, 0.94, 0.90), uSunColor, 0.34);
  vec3 duskMod = mix(vec3(1.0), mix(vec3(0.76), uDuskGlowColor * 0.48 + vec3(0.54), 0.42), uDuskFactor * 0.48);
  vec3 litBody = dampedRgb * sunMod * duskMod * topAo * bottomAo;

  vec3 framed = mix(uMortarColor * 0.86, litBody, edgeMask);
  fragColor = vec4(linearToSrgbOut(framed), tex.a * uOpacity);
}
`;

function createFallbackPixelTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array([244, 239, 230, 255]), 1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawArchitecturalPlaqueCanvas(
  canvas: HTMLCanvasElement,
  spec: BayArchitecturalPlaqueSpec,
  palette: PaletteDefinition,
  locale: Locale,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const { tokens } = palette;

  ctx.fillStyle = tokens.stoneElevated;
  ctx.fillRect(0, 0, width, height);

  // Grano mineral sutil sobre piedra caliza
  ctx.fillStyle = tokens.stone;
  ctx.fillRect(28, 28, width - 56, height - 56);

  // Filete de mortero perimetral
  ctx.strokeStyle = tokens.mortar;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Jamba esmaltada de arranque
  ctx.fillStyle = tokens.glazeDeep;
  ctx.fillRect(48, 48, 14, height - 96);

  const leftX = 104;
  const contentWidth = width - leftX - 96;

  // Epigrafe superior
  ctx.fillStyle = tokens.accentText;
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillText(spec.kicker[locale], leftX, 134);

  // Titulo monumental
  ctx.fillStyle = tokens.ink;
  ctx.font = '400 154px "Mazius Display", Georgia, serif';
  ctx.fillText(spec.headline, leftX, 298);

  // Filete horizontal
  ctx.fillStyle = tokens.mortar;
  ctx.fillRect(leftX, 342, contentWidth, 2);

  // Subtitulo de categoria
  ctx.fillStyle = tokens.ink;
  ctx.font = '500 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(spec.subline[locale], leftX, 404);

  // Bloques modulares del monorepo (distribuidos en banda superior visible sobre el zocalo)
  ctx.fillStyle = tokens.stoneElevated;
  ctx.fillRect(leftX, 444, contentWidth, 148);
  ctx.strokeStyle = tokens.mortar;
  ctx.lineWidth = 2;
  ctx.strokeRect(leftX, 444, contentWidth, 148);

  const modules = ['apps/web', 'packages/ui', 'packages/config', 'packages/db', 'packages/content'];
  const gap = 14;
  const cellW = (contentWidth - 48 - gap * (modules.length - 1)) / modules.length;
  modules.forEach((modName, idx) => {
    const bx = leftX + 24 + idx * (cellW + gap);
    const by = 472;
    ctx.fillStyle = tokens.stone;
    ctx.fillRect(bx, by, cellW, 92);
    ctx.strokeStyle = idx === 1 ? tokens.glazeDeep : tokens.mortar;
    ctx.lineWidth = idx === 1 ? 2.5 : 1.5;
    ctx.strokeRect(bx, by, cellW, 92);

    ctx.fillStyle = tokens.accentText;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(modName, bx + cellW * 0.5, by + 53, cellW - 14);
  });
  ctx.textAlign = 'left';

  // Metadatos del stack (alineados arriba-derecha para permanecer legibles sobre la placa editorial)
  ctx.fillStyle = tokens.inkMuted;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(spec.footerLine, leftX, 654, contentWidth);

  ctx.fillStyle = tokens.glazeDeep;
  ctx.fillRect(leftX, 696, 120, 4);

  ctx.fillStyle = tokens.inkMuted;
  ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(spec.noteLine[locale], leftX, 754);
}

interface PlateMaterialHandle {
  readonly material: THREE.ShaderMaterial;
  readonly setDuskFactor: (value: number) => void;
  readonly setLoadedTexture: (texture: THREE.Texture) => void;
}

function createArtworkMaterial(
  palette: PaletteDefinition,
  initialTexture: THREE.Texture,
  initialOpacity: number,
  warmHighlightDamp: number,
): PlateMaterialHandle {
  const uniforms = {
    uMap: { value: initialTexture },
    uSunColor: { value: new THREE.Color(palette.shader.sunColor) },
    uMortarColor: { value: new THREE.Color(palette.shader.mortarColor) },
    uDuskGlowColor: { value: new THREE.Color(palette.shader.duskGlowColor) },
    uDuskFactor: { value: 0 },
    uOpacity: { value: initialOpacity },
    uWarmHighlightDamp: { value: warmHighlightDamp },
  };

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: BAY_ARTWORK_VERT,
    fragmentShader: BAY_ARTWORK_FRAG,
    transparent: true,
    depthWrite: true,
  });

  const setDuskFactor = (value: number): void => {
    uniforms.uDuskFactor.value = value;
  };

  const setLoadedTexture = (texture: THREE.Texture): void => {
    uniforms.uMap.value = texture;
    uniforms.uOpacity.value = 1;
  };

  return { material, setDuskFactor, setLoadedTexture };
}

interface BayPlateMountProps {
  readonly bay: ProjectBayLayout;
  readonly layout: PavilionLayout;
  readonly palette: PaletteDefinition;
  readonly maxAnisotropy: number;
}

interface ArchitecturalPlaqueHandle {
  readonly material: THREE.ShaderMaterial;
  readonly geometry: THREE.PlaneGeometry;
  readonly setDuskFactor: (value: number) => void;
  readonly redraw: (spec: BayArchitecturalPlaqueSpec, palette: PaletteDefinition, locale: Locale) => void;
  readonly dispose: () => void;
}

function createArchitecturalPlaqueHandle(
  bay: ProjectBayLayout,
  palette: PaletteDefinition,
  maxAnisotropy: number,
): ArchitecturalPlaqueHandle {
  const cvs = document.createElement('canvas');
  cvs.width = 1440;
  cvs.height = 1040;

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const matHandle = createArtworkMaterial(palette, tex, 1, 0.28);
  const geom = new THREE.PlaneGeometry(bay.width - 0.54, bay.height - 0.48);

  return {
    material: matHandle.material,
    geometry: geom,
    setDuskFactor: matHandle.setDuskFactor,
    redraw: (spec, activePalette, locale) => {
      drawArchitecturalPlaqueCanvas(cvs, spec, activePalette, locale);
      tex.needsUpdate = true;
    },
    dispose: () => {
      tex.dispose();
      matHandle.material.dispose();
      geom.dispose();
    },
  };
}

function BayImagePlate({
  bay,
  layout,
  imageSrc,
  imageWidth,
  imageHeight,
  palette,
  maxAnisotropy,
}: BayPlateMountProps & {
  readonly imageSrc: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
}) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const textureReady = loadedSrc === imageSrc;

  const { handle, fallbackTex, geometry } = useMemo(() => {
    const aspect = imageWidth / Math.max(imageHeight, 1);
    const maxW = Math.min(bay.width - 0.34, 2.2);
    const maxH = bay.height - 0.42;
    let w = maxW;
    let h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }

    const fallback = createFallbackPixelTexture();
    const matHandle = createArtworkMaterial(palette, fallback, 0, 0.72);
    const geom = new THREE.PlaneGeometry(w, h);
    return { handle: matHandle, fallbackTex: fallback, geometry: geom };
  }, [bay.height, bay.width, imageHeight, imageWidth, palette]);

  useFrame(() => {
    const scroll = getScrollFrameState();
    const { duskFactor } = resolveScrollStateFromProgress(
      layout,
      scroll.progress,
      palette.shader.sunElevationDeg,
    );
    handle.setDuskFactor(duskFactor);
  });

  useEffect(() => {
    let disposed = false;
    let loadedTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      imageSrc,
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.anisotropy = maxAnisotropy;
        texture.needsUpdate = true;
        loadedTexture = texture;
        handle.setLoadedTexture(texture);
        setLoadedSrc(imageSrc);
      },
      undefined,
      () => {
        // Silencio limpio si falla descarga offline; el fondo ceramico permanece integro
      },
    );

    return () => {
      disposed = true;
      loadedTexture?.dispose();
      fallbackTex.dispose();
      handle.material.dispose();
      geometry.dispose();
    };
  }, [fallbackTex, geometry, handle, imageSrc, maxAnisotropy]);

  const yOffset = bay.featured ? bay.height * 0.5 + 0.14 : bay.height * 0.5 + 0.22;

  return (
    <mesh
      name={`artwork-plate-${bay.slug}`}
      visible={textureReady}
      position={[bay.centerX, yOffset, bay.panelZ + 0.018]}
      geometry={geometry}
      material={handle.material}
    />
  );
}

function BayArchitecturalPlaquePlate({
  bay,
  layout,
  plaqueSpec,
  palette,
  locale,
  maxAnisotropy,
}: BayPlateMountProps & {
  readonly plaqueSpec: BayArchitecturalPlaqueSpec;
  readonly locale: Locale;
}) {
  const plaqueHandle = useMemo(
    () => createArchitecturalPlaqueHandle(bay, palette, maxAnisotropy),
    [bay, maxAnisotropy, palette],
  );

  useFrame(() => {
    const scroll = getScrollFrameState();
    const { duskFactor } = resolveScrollStateFromProgress(
      layout,
      scroll.progress,
      palette.shader.sunElevationDeg,
    );
    plaqueHandle.setDuskFactor(duskFactor);
  });

  useEffect(() => {
    let active = true;
    plaqueHandle.redraw(plaqueSpec, palette, locale);

    void document.fonts.ready.then(() => {
      if (!active) return;
      plaqueHandle.redraw(plaqueSpec, palette, locale);
    });

    return () => {
      active = false;
    };
  }, [locale, palette, plaqueHandle, plaqueSpec]);

  useEffect(() => {
    return () => {
      plaqueHandle.dispose();
    };
  }, [plaqueHandle]);

  const yOffset = bay.featured ? bay.height * 0.5 + 0.14 : bay.height * 0.5 + 0.18;

  return (
    <mesh
      name={`plaque-plate-${bay.slug}`}
      position={[bay.centerX, yOffset, bay.panelZ + 0.018]}
      geometry={plaqueHandle.geometry}
      material={plaqueHandle.material}
    />
  );
}

/**
 * Monta dentro de los vanos de Estancia II las capturas reales optimizadas (Bonco)
 * y las placas arquitectonicas caladas (Campus mientras llega su captura final).
 */
export function BayArtworkPlates({ layout, palette, locale }: BayArtworkPlatesProps) {
  const { gl } = useThree();
  const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 4);

  return (
    <>
      {layout.bays.map((bay) => {
        const media = BAY_MEDIA_CATALOG[bay.slug];
        if (!media) return null;

        if (media.imageSrc && media.imageWidth && media.imageHeight) {
          return (
            <BayImagePlate
              key={bay.slug}
              bay={bay}
              layout={layout}
              imageSrc={media.imageSrc}
              imageWidth={media.imageWidth}
              imageHeight={media.imageHeight}
              palette={palette}
              maxAnisotropy={maxAnisotropy}
            />
          );
        }

        if (media.plaque) {
          return (
            <BayArchitecturalPlaquePlate
              key={bay.slug}
              bay={bay}
              layout={layout}
              plaqueSpec={media.plaque}
              palette={palette}
              locale={locale}
              maxAnisotropy={maxAnisotropy}
            />
          );
        }

        return null;
      })}
    </>
  );
}
