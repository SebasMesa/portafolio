/** Resuelve una ruta pública teniendo en cuenta la base de GitHub Pages. */
export function resolveAsset(src: string): string {
  return src.startsWith('/') ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src;
}
