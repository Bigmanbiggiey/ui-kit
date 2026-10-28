import { useId, useState } from 'react'

export interface ProductVariant {
  id: string
  label: string
  /** Pre-rendered image of the product/room in this finish (e.g. Blender renders from one camera). */
  image: string
  alt: string
  /** Swatch fill: a CSS colour, gradient or `url(...)` texture. */
  swatch: string
  price?: string
  description?: string
}

export interface ProductConfiguratorProps {
  variants: ProductVariant[]
  defaultId?: string
  /** Question shown above the swatches, e.g. "Wall finish". */
  title: string
  onChange?: (variant: ProductVariant) => void
  aspectRatio?: string
  className?: string
}

/**
 * "Try before you buy": swap finishes, colours or lighting and see the real result. All
 * variants are stacked and cross-faded, so switching is instant after the first load. The
 * swatches are a native radio group, so arrow keys and screen readers work.
 */
export function ProductConfigurator({
  variants,
  defaultId,
  title,
  onChange,
  aspectRatio = '4 / 3',
  className = '',
}: ProductConfiguratorProps) {
  const [activeId, setActiveId] = useState(defaultId ?? variants[0]?.id)
  const active = variants.find((v) => v.id === activeId) ?? variants[0]
  const name = useId()

  return (
    <div className={`grid gap-6 md:grid-cols-[1.6fr_1fr] md:items-center ${className}`}>
      <div className="relative overflow-hidden rounded-2xl bg-current/5" style={{ aspectRatio }}>
        {variants.map((v) => (
          <img
            key={v.id}
            src={v.image}
            alt={v.id === active.id ? v.alt : ''}
            aria-hidden={v.id !== active.id}
            draggable={false}
            className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${
              v.id === active.id ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </div>

      <fieldset>
        <legend className="text-sm tracking-widest text-current/60 uppercase">{title}</legend>
        <p className="mt-2 text-2xl font-semibold">{active.label}</p>
        {active.description && <p className="mt-1 text-current/70">{active.description}</p>}
        {active.price && <p className="mt-2 font-semibold">{active.price}</p>}

        <div className="mt-5 flex flex-wrap gap-3">
          {variants.map((v) => (
            <label key={v.id} className="cursor-pointer" title={v.label}>
              <input
                type="radio"
                name={name}
                value={v.id}
                checked={v.id === active.id}
                onChange={() => {
                  setActiveId(v.id)
                  onChange?.(v)
                }}
                className="peer sr-only"
              />
              <span className="sr-only">{v.label}</span>
              <span
                aria-hidden
                className="block size-12 rounded-full border-2 border-white/20 bg-cover bg-center ring-offset-2 ring-offset-transparent transition peer-checked:scale-110 peer-checked:ring-2 peer-checked:ring-current peer-focus-visible:ring-2 peer-focus-visible:ring-current/60"
                style={{ background: v.swatch }}
              />
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
