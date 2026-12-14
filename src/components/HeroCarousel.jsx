import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { money } from '../lib/format'
import { toneFor } from '../lib/theme'

const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'
const DURATION = 650

// Бараа бүрийн байрлал: center (урд, том), left/right (хажууд, бүдэг), back (ард)
function roleOf(index, active, count) {
  const d = (index - active + count) % count
  if (d === 0) return 'center'
  if (d === 1) return 'right'
  if (d === count - 1) return 'left'
  if (d === 2 && count === 4) return 'back'
  return 'hidden'
}

// size: 'mobile' (<640) · 'compact' (<1100, хажуугийн бараа бичгээс дээш) · 'wide'
function roleStyle(role, size) {
  const mobile = size === 'mobile'
  const compact = size === 'compact'
  const base = { transform: 'translateX(-50%) scale(1)', filter: 'blur(0px)', opacity: 1 }
  switch (role) {
    case 'center': return { ...base, zIndex: 20, left: '50%', height: mobile ? '34%' : '70%', bottom: mobile ? '30%' : '6%' }
    case 'left': return { ...base, filter: 'blur(2px)', opacity: 0.85, zIndex: 10, left: mobile ? '18%' : compact ? '24%' : '33%', height: mobile ? '16%' : compact ? '22%' : '27%', bottom: mobile ? '34%' : compact ? '42%' : '15%' }
    case 'right': return { ...base, filter: 'blur(2px)', opacity: 0.85, zIndex: 10, left: mobile ? '82%' : compact ? '76%' : '67%', height: mobile ? '16%' : compact ? '22%' : '27%', bottom: mobile ? '34%' : compact ? '42%' : '15%' }
    case 'back': return { ...base, filter: 'blur(4px)', opacity: 0.9, zIndex: 5, left: '50%', height: mobile ? '13%' : '22%', bottom: mobile ? '36%' : '14%' }
    default: return { ...base, opacity: 0, zIndex: 1, left: '50%', height: '10%', bottom: '20%' }
  }
}

// Нүүр хуудасны 3D бүтээгдэхүүний carousel (motionsites.ai "ToonHub" hero-оос санаа авсан)
// items: дэвсгэргүй зурагтай (cutout_url) бараанууд; onChange(index) — идэвхтэй бараа солигдоход
export default function HeroCarousel({ items, onChange }) {
  const [active, setActive] = useState(0)
  const [animating, setAnimating] = useState(false)
  const sizeOf = () => (window.innerWidth < 640 ? 'mobile' : window.innerWidth < 1100 ? 'compact' : 'wide')
  const [size, setSize] = useState(sizeOf)
  const mobile = size === 'mobile'
  const touchX = useRef(null)
  const count = items.length

  // Бүх зургийг урьдчилан ачаална
  useEffect(() => { items.forEach((p) => { const img = new Image(); img.src = p.cutout_url }) }, [items])

  useEffect(() => {
    const onResize = () => setSize(sizeOf())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const navigate = useCallback((dir) => {
    if (animating || count < 2) return
    setAnimating(true)
    setActive((prev) => (dir === 'next' ? (prev + 1) % count : (prev + count - 1) % count))
    setTimeout(() => setAnimating(false), DURATION)
  }, [animating, count])

  useEffect(() => { onChange?.(active) }, [active, onChange])

  // Гарын ← → товчлуур
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      if (e.key === 'ArrowRight') navigate('next')
      if (e.key === 'ArrowLeft') navigate('prev')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  if (!count) return null
  const current = items[active]
  const tone = toneFor(current.category_id)
  const words = [...new Set(items.map((p) => toneFor(p.category_id).word))]
  const transition = `transform ${DURATION}ms ${EASE}, filter ${DURATION}ms ${EASE}, opacity ${DURATION}ms ${EASE}, left ${DURATION}ms ${EASE}, height ${DURATION}ms ${EASE}, bottom ${DURATION}ms ${EASE}`

  return (
    <section aria-roledescription="carousel" aria-label="Онцлох бүтээгдэхүүн"
      className="relative h-[calc(100svh-104px)] min-h-[560px] w-full overflow-hidden text-ivory"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 40) navigate(dx < 0 ? 'next' : 'prev')
        touchX.current = null
      }}>

      {/* Ард байх том ghost бичиг — ангилал солигдоход crossfade */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[16%] z-[2] grid select-none place-items-center sm:top-[12%]">
        {words.map((w) => (
          <span key={w} className="ghost-word col-start-1 row-start-1 whitespace-nowrap font-display uppercase leading-none tracking-[-0.02em]"
            style={{ fontSize: 'clamp(90px, 27vw, 400px)', opacity: w === tone.word ? 1 : 0, transition: `opacity ${DURATION}ms ${EASE}, color ${DURATION}ms ${EASE}` }}>
            {w}
          </span>
        ))}
      </div>

      {/* Бараанууд */}
      <div className="absolute inset-0 z-[3]">
        {items.map((p, i) => {
          const role = roleOf(i, active, count)
          return (
            <Link key={p.id} to={`/products/${p.id}`} tabIndex={role === 'center' ? 0 : -1} aria-hidden={role !== 'center'}
              aria-label={role === 'center' ? `${p.name} — дэлгэрэнгүй` : undefined}
              className="absolute block" style={{ aspectRatio: '0.8 / 1', transition, willChange: 'transform, filter, opacity', pointerEvents: role === 'center' ? 'auto' : 'none', ...roleStyle(role, size) }}>
              <span className={`block size-full ${role === 'center' ? 'animate-float' : ''}`}>
                <img src={p.cutout_url} alt={role === 'center' ? p.name : ''} draggable={false} className="cutout" />
              </span>
            </Link>
          )
        })}
        {/* Урд барааны сүүдэр */}
        <span aria-hidden className="absolute left-1/2 z-[4] h-5 w-[22%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl sm:h-8 sm:w-[16%]"
          style={{ bottom: mobile ? '29%' : '5%' }} />
      </div>

      {/* Тоолуур */}
      <p className="absolute right-4 top-6 z-[60] font-display text-lg tracking-wider sm:right-10">
        {String(active + 1).padStart(2, '0')}<span className="opacity-40"> / {String(count).padStart(2, '0')}</span>
      </p>

      {/* Зүүн доод: нэр, тайлбар, сумнууд */}
      <div className="absolute bottom-6 left-4 z-[60] max-w-[330px] sm:bottom-16 sm:left-10 lg:left-20" aria-live="polite">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-60">{current.brand_name}</p>
        <p className="mb-2 mt-1 text-base font-extrabold uppercase tracking-wide sm:mb-3 sm:text-[22px] sm:leading-tight">{current.name}</p>
        <p className="mb-4 hidden text-sm leading-relaxed opacity-75 sm:mb-5 sm:line-clamp-3">{current.description}</p>
        <div className="flex items-center gap-3">
          <button type="button" className="btn-round" onClick={() => navigate('prev')} aria-label="Өмнөх бараа"><ArrowLeft size={26} strokeWidth={2.25} /></button>
          <button type="button" className="btn-round" onClick={() => navigate('next')} aria-label="Дараагийн бараа"><ArrowRight size={26} strokeWidth={2.25} /></button>
        </div>
      </div>

      {/* Баруун доод: үнэ ба холбоос */}
      <div className="absolute bottom-6 right-4 z-[60] text-right sm:bottom-16 sm:right-10">
        <p className="mb-1 text-sm font-bold opacity-70 sm:text-base">{money(current.price)}</p>
        <Link to={`/products/${current.id}`}
          className="flex items-center gap-2 font-display uppercase leading-none tracking-[-0.02em] opacity-95 transition hover:opacity-100"
          style={{ fontSize: 'clamp(26px, 4.4vw, 64px)' }}>
          Үзэх <ArrowRight className="size-6 sm:size-10" strokeWidth={2.25} />
        </Link>
      </div>
    </section>
  )
}
