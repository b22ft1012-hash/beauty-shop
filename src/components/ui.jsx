import { AlertTriangle, Inbox, Loader2 } from 'lucide-react'
import { ORDER_STATUS } from '../lib/format'

// Ачаалж буй, хоосон, алдааны төлвийг бүх хуудсанд нэг ижил харуулна

export function Spinner({ text = 'Ачаалж байна...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm font-medium text-ivory/70" role="status">
      <Loader2 className="animate-spin" size={20} /> {text}
    </div>
  )
}

// Бүтээгдэхүүний карт ачаалагдах үеийн skeleton
export function CardSkeleton({ count = 8 }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="animate-pulse">
      <div className="aspect-[4/5] rounded-[28px] bg-white/25" />
      <div className="mt-4 h-2.5 w-1/3 rounded bg-white/25" />
      <div className="mt-3 h-4 w-3/4 rounded bg-white/25" />
    </div>
  ))
}

export function EmptyState({ title, text, action, icon: Icon = Inbox }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-raised text-ivory"><Icon size={24} strokeWidth={1.5} /></span>
      <h3 className="display mt-2 text-3xl">{title}</h3>
      {text && <p className="max-w-sm text-sm leading-relaxed text-muted">{text}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

export function ErrorState({ text = 'Өгөгдөл татахад алдаа гарлаа.', onRetry }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center text-danger" role="alert">
      <AlertTriangle size={30} strokeWidth={1.5} />
      <p className="text-sm">{text}</p>
      {onRetry && <button className="btn-outline mt-1" onClick={onRetry}>Дахин оролдох</button>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, text, children }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-5 animate-fade-up">
      <div>
        {eyebrow && <p className="eyebrow-white mb-3">{eyebrow}</p>}
        <h1 className="display text-5xl text-white md:text-7xl">{title}</h1>
        {text && <p className="mt-3 max-w-xl text-sm font-medium text-white/85">{text}</p>}
      </div>
      {children}
    </div>
  )
}

export function StatusBadge({ status }) {
  const s = ORDER_STATUS[status] || ORDER_STATUS.pending
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.className}`}>{s.label}</span>
}

// Админ хуудсуудын гарчиг
export function AdminTitle({ title, text, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-5xl text-white md:text-6xl">{title}</h1>
        {text && <p className="mt-1.5 text-sm font-medium text-white/85">{text}</p>}
      </div>
      {children}
    </div>
  )
}
