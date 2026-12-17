import type { ElementType, ReactNode } from 'react'
import { splitLetters } from './letters'

export interface ObjectLettersProps {
  /** The word as people should read it, e.g. "Mbao". */
  text: string
  /** Pictures that stand in for letters, keyed by the letter's position in `text` (0-based). */
  glyphs: Record<number, ReactNode>
  /** Show the real letter first and swap in the picture on hover/focus (the "spot the object" reveal). */
  reveal?: boolean
  as?: ElementType
  className?: string
}

/**
 * A wordmark where some letters are made of objects: a cashew for the C, a log's growth rings for
 * the O, a chilli for the i. The pictures are sized to the font's x-height/cap height so they sit on the
 * baseline with real type around them. Screen readers and crawlers get the plain word. With `reveal`
 * the word starts in plain type and the objects appear on hover or focus (and on touch, as a tap).
 * Inspired by @poojasharmadesigns' letter-from-object concepts.
 */
export function ObjectLetters({ text, glyphs, reveal = false, as: Tag = 'p', className = '' }: ObjectLettersProps) {
  const segments = splitLetters(
    text,
    Object.keys(glyphs).map(Number),
  )

  return (
    <Tag className={`group/ol leading-none focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-current ${className}`} aria-label={text} tabIndex={reveal ? 0 : undefined}>
      {segments.map((s, i) =>
        s.kind === 'text' ? (
          <span key={i} aria-hidden>
            {s.text}
          </span>
        ) : (
          <span key={i} aria-hidden className="relative inline-block align-baseline" style={{ width: '0.62em', height: '0.72em' }}>
            {reveal && (
              <span className="absolute inset-x-0 bottom-0 text-center transition-opacity duration-300 group-hover/ol:opacity-0 group-focus/ol:opacity-0" style={{ lineHeight: 'inherit' }}>
                {s.char}
              </span>
            )}
            <span
              className={`absolute inset-0 grid place-items-end justify-center *:max-h-full *:max-w-full ${
                reveal ? 'scale-50 opacity-0 transition duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/ol:scale-100 group-hover/ol:opacity-100 group-focus/ol:scale-100 group-focus/ol:opacity-100' : ''
              }`}
            >
              {glyphs[s.index]}
            </span>
          </span>
        ),
      )}
    </Tag>
  )
}
