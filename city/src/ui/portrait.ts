// Faces for the people who talk in the story: small pictures rendered ahead of time from full-detail character models
// (tools/assets/make-faces.mjs). The addresses are written out in full, one by one, because the Gravity export rewrites them.

const CAST: readonly { names: readonly string[]; face: string }[] = [
  { names: ['コトハ', 'Kotoha'], face: 'assets/face-kotoha.webp' },
  { names: ['ゲン', 'Gen'], face: 'assets/face-gen.webp' },
  { names: ['レン', 'Ren'], face: 'assets/face-ren.webp' },
  { names: ['タキ署長', 'Chief Taki'], face: 'assets/face-taki.webp' },
];

/** Splits "コトハ：こんにちは" / "Kotoha: Hello" into the speaker, the address of the speaker's face and what is said.
 * A line nobody in the cast says comes back whole, with no face. */
export function speakerOf(line: string): { name: string; face: string; text: string } {
  const m = /^([^：:]{1,14})[：:]\s*/.exec(line);
  if (m) for (const k of CAST) if (k.names.includes(m[1])) return { name: m[1], face: k.face, text: line.slice(m[0].length) };
  return { name: '', face: '', text: line };
}
