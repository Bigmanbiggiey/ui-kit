export type LetterSegment = { kind: 'text'; text: string } | { kind: 'glyph'; index: number; char: string }

/** Split `text` into runs of plain letters and the single characters at `indices` that get a picture. */
export function splitLetters(text: string, indices: number[]): LetterSegment[] {
  const swap = new Set(indices.filter((i) => i >= 0 && i < text.length))
  const out: LetterSegment[] = []
  let run = ''
  ;[...text].forEach((char, i) => {
    if (swap.has(i)) {
      if (run) out.push({ kind: 'text', text: run })
      run = ''
      out.push({ kind: 'glyph', index: i, char })
    } else run += char
  })
  if (run) out.push({ kind: 'text', text: run })
  return out
}
