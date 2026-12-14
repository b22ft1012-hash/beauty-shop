import { Check, CreditCard, PackageCheck, Receipt, Truck, XCircle } from 'lucide-react'
import { ORDER_FLOW, ORDER_STATUS, formatDateTime } from '../lib/format'

// Захиалгын явц: Захиалсан → Төлөгдсөн → Хүргэлтэнд гарсан → Хүргэгдсэн
// Алхам бүрийн огноо orders хүснэгтийн created_at / paid_at / shipped_at / delivered_at-аас
// (админ төлөв солиход өгөгдлийн сангийн trigger огноог автоматаар бичнэ).
const STEPS = [
  { key: 'pending', label: 'Захиалсан', icon: Receipt, date: 'created_at' },
  { key: 'paid', label: 'Төлөгдсөн', icon: CreditCard, date: 'paid_at' },
  { key: 'shipped', label: 'Хүргэлтэнд гарсан', icon: Truck, date: 'shipped_at' },
  { key: 'delivered', label: 'Хүргэгдсэн', icon: PackageCheck, date: 'delivered_at' },
]

const MESSAGE = {
  pending: 'Төлбөр хүлээгдэж байна. QPay-ээр төлмөгц автоматаар баталгаажна.',
  paid: 'Төлбөр баталгаажлаа. Захиалгыг тань бэлтгэж байна.',
  shipped: 'Захиалга хүргэлтэнд гарсан. 24 цагийн дотор хүргэгдэнэ.',
  delivered: 'Захиалга хүргэгдсэн. Манайхаар үйлчлүүлсэнд баярлалаа!',
}

export default function OrderTracker({ order }) {
  if (order.status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-danger/8 px-4 py-3 text-sm font-semibold text-danger">
        <XCircle size={18} /> Захиалга цуцлагдсан
      </div>
    )
  }

  const current = ORDER_FLOW.indexOf(order.status)
  const color = ORDER_STATUS[order.status]?.color

  return (
    <div>
      <p className="flex items-start gap-2.5 text-sm font-semibold">
        <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <span><span style={{ color }}>{ORDER_STATUS[order.status]?.label}.</span> <span className="font-medium text-ivory/70">{MESSAGE[order.status]}</span></span>
      </p>

      <ol className="mt-5 grid grid-cols-4" aria-label="Захиалгын явц">
        {STEPS.map((s, i) => {
          const done = i < current || (i === current && s.key === 'delivered')
          const active = i === current && !done
          const Icon = done ? Check : s.icon
          return (
            <li key={s.key} className="relative flex flex-col items-center text-center" aria-current={active ? 'step' : undefined}>
              {/* алхам хоорондын шугам */}
              {i > 0 && <span aria-hidden className={`absolute right-1/2 top-[19px] h-[3px] w-full -translate-x-[22px] rounded ${i <= current ? 'bg-ivory' : 'bg-line'}`} style={{ width: 'calc(100% - 44px)' }} />}
              <span className={`relative z-10 grid size-10 place-items-center rounded-full border-2 transition ${
                done ? 'border-ivory bg-ivory text-white'
                  : active ? 'border-ivory bg-white text-ivory ring-4 ring-ivory/10'
                    : 'border-line bg-white text-muted/60'}`}>
                <Icon size={17} strokeWidth={2.4} />
              </span>
              <span className={`mt-2 text-[11px] font-bold leading-tight sm:text-xs ${i <= current ? 'text-ivory' : 'text-muted/70'}`}>{s.label}</span>
              <span className="mt-0.5 text-[10px] text-muted sm:text-[11px]">{i <= current && order[s.date] ? formatDateTime(order[s.date]) : '—'}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
