/** Parses an optional number field; empty → undefined, out of range → error text. */
export function parseOptional(text: string, min: number, max: number): { value?: number; error?: string } {
  const t = text.trim().replace(',', '.');
  if (!t) return {};
  const v = Number(t);
  if (!Number.isFinite(v) || v < min || v > max) return { error: `Enter a number between ${min} and ${max}` };
  return { value: v };
}
