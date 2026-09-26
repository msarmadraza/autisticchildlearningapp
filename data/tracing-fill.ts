import geometry from "./tracing-fills.json";
import silhouettes from "./tracing-silhouettes.json";

export type StrokeFill = { path: string; slices: string[]; pixels: number };
export const tracingFills: Record<string, StrokeFill[]> = geometry;
export const tracingSilhouettes: Record<string, string> = silhouettes;

/** Reveal the complete stroke width at each accepted writing position. */
export function revealedFill(
  fill: StrokeFill,
  travel: number,
  length: number,
): string {
  if (!Number.isFinite(travel) || travel <= 0) return "";
  if (travel >= length) return fill.path;
  const count = Math.ceil((travel / length) * fill.slices.length);
  return fill.slices.slice(0, count).join("");
}
