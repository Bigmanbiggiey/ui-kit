import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export interface GalleryItem {
  id: string
  src: string
  alt: string
  title: string
  description?: string
}

export interface ExpandGalleryProps {
  items: GalleryItem[]
  label: string
  className?: string
}

/** Runs a DOM update as a view transition when supported, otherwise immediately. */
function withTransition(update: () => void): Promise<void> {
  if (!document.startViewTransition) {
    update()
    return Promise.resolve()
  }
  return document.startViewTransition(() => flushSync(update)).finished
}

/**
 * Thumbnail grid where the picked image morphs into a full-screen view and back (the
 * shared-element "Flip" gallery from Codrops / Motion Primitives "Morphing Dialog"). Uses the
 * View Transitions API with a single dynamic `view-transition-name`; browsers without it just
 * swap instantly. Focus moves to the detail heading and back to the thumbnail, Escape closes.
 */
export function ExpandGallery({ items, label, className = '' }: ExpandGalleryProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  // Only the thumbnail being morphed carries the transition name, so names stay unique.
  const [morphId, setMorphId] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const thumbRefs = useRef(new Map<string, HTMLButtonElement>())
  const open = items.find((i) => i.id === openId)

  const show = (id: string) => {
    flushSync(() => setMorphId(id))
    void withTransition(() => setOpenId(id)).finally(() => headingRef.current?.focus())
  }
  const hide = () => {
    const id = openId
    if (!id) return
    void withTransition(() => setOpenId(null)).finally(() => {
      thumbRefs.current.get(id)?.focus()
      setMorphId(null)
    })
  }

  useEffect(() => {
    if (!openId) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <div className={className}>
      <style>{`@media (prefers-reduced-motion: reduce){::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}`}</style>
      <ul aria-label={label} className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              ref={(el) => {
                if (el) thumbRefs.current.set(item.id, el)
              }}
              onClick={() => show(item.id)}
              aria-label={`Open ${item.title}`}
              className="block w-full overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-current"
            >
              <img
                src={item.src}
                alt=""
                className="aspect-square w-full object-cover transition duration-500 hover:scale-105"
                style={{ viewTransitionName: morphId === item.id && openId !== item.id ? 'gallery-hero' : undefined }}
              />
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="gallery-detail-title" className="fixed inset-0 z-[60] grid bg-black/90 p-4 text-white md:grid-cols-[2fr_1fr] md:p-10">
          <img src={open.src} alt={open.alt} className="h-full max-h-[70svh] w-full rounded-2xl object-cover md:max-h-none" style={{ viewTransitionName: 'gallery-hero' }} />
          <div className="flex flex-col justify-end gap-3 p-4 md:p-8">
            <h3 id="gallery-detail-title" ref={headingRef} tabIndex={-1} className="font-serif text-4xl outline-none">
              {open.title}
            </h3>
            {open.description && <p className="text-white/75">{open.description}</p>}
            <button type="button" onClick={hide} className="mt-4 self-start rounded-full border border-white/40 px-5 py-2 text-sm hover:bg-white/10">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
