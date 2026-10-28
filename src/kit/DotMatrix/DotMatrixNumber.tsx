import { layoutDots } from './font'

export interface DotMatrixNumberProps {
  /** Numbers are formatted with the locale; strings are shown as-is ("KES 1,240", "12:45"). */
  value: number | string
  locale?: string
  /** Lit dot colour (defaults to currentColor). */
  color?: string
  /** Opacity of unlit dots; 0 hides them. */
  dim?: number
  /** Dot height of the whole number, any CSS length. */
  height?: string
  className?: string
}

/**
 * A number drawn as a grid of LED dots — the dot-matrix "$1,240" style of fintech and AI apps.
 * When the value changes, only the characters that changed re-light, column by column, like a
 * departure board. Crisp SVG at any size; screen readers read the plain value. Supports digits,
 * $ K E S % + - / , . : and spaces. Inspired by @ose.builds' "Kept" budgeting app.
 */
export function DotMatrixNumber({ value, locale = 'en-KE', color = 'currentColor', dim = 0.12, height = '3.5rem', className = '' }: DotMatrixNumberProps) {
  const text = typeof value === 'number' ? value.toLocaleString(locale) : value
  const { glyphs, columns } = layoutDots(text)
  const step = 10

  return (
    <span role="img" aria-label={text} className={`inline-block align-middle ${className}`}>
      <svg viewBox={`0 0 ${columns * step} ${7 * step}`} style={{ height, width: 'auto', overflow: 'visible' }} aria-hidden>
        {glyphs.map((g, gi) => (
          // Keyed by character, so a changed character remounts and replays its light-up.
          <g key={`${gi}-${g.char}`} className="dm-glyph">
            {g.rows.flatMap((row, y) =>
              [...row].map((bit, x) => (
                <circle
                  key={`${x}-${y}`}
                  cx={(g.x + x) * step + step / 2}
                  cy={y * step + step / 2}
                  r={step * 0.36}
                  fill={color}
                  opacity={bit === '1' ? 1 : dim}
                  className={bit === '1' ? 'dm-on' : undefined}
                  style={bit === '1' ? { animationDelay: `${x * 45 + y * 12}ms` } : undefined}
                />
              )),
            )}
          </g>
        ))}
      </svg>
      <style>{'@keyframes dm-on{from{opacity:.12}50%{opacity:1;filter:brightness(1.8)}}.dm-on{animation:dm-on .4s ease-out backwards}@media (prefers-reduced-motion:reduce){.dm-on{animation:none}}'}</style>
    </span>
  )
}
