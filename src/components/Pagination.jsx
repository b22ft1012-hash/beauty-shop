import { ChevronLeft, ChevronRight } from 'lucide-react'

// Хуудаслалт — өнгөт дэвсгэр дээр цагаан дугуй товчнууд
export default function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)
  const base = 'grid size-11 place-items-center rounded-full border-2 text-sm font-bold transition'
  return (
    <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Хуудаслалт">
      <button className={`${base} border-white text-white hover:bg-white/12 disabled:opacity-30`} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Өмнөх хуудас">
        <ChevronLeft size={18} strokeWidth={2.5} />
      </button>
      {pages.map((p) => (
        <button key={p} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}
          className={`${base} ${p === page ? 'border-white bg-white text-ivory' : 'border-white/60 text-white hover:border-white'}`}>
          {p}
        </button>
      ))}
      <button className={`${base} border-white text-white hover:bg-white/12 disabled:opacity-30`} disabled={page === pageCount} onClick={() => onChange(page + 1)} aria-label="Дараагийн хуудас">
        <ChevronRight size={18} strokeWidth={2.5} />
      </button>
    </nav>
  )
}
