import { useNavigate } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { FREE_SHIPPING, money } from '../lib/format'
import { toneFor } from '../lib/theme'

// Баруун талаас гарч ирэх сагс
export default function CartDrawer() {
  const { items, open, setOpen, changeQty, remove, total, count } = useCart()
  const navigate = useNavigate()
  if (!open) return null

  const progress = Math.min(100, (total / FREE_SHIPPING) * 100)
  const go = (path) => { setOpen(false); navigate(path) }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <aside className="flex h-full w-full max-w-md flex-col bg-surface text-ivory shadow-2xl sm:rounded-l-[32px]" aria-label="Худалдан авалтын сагс">
        <div className="flex items-center justify-between border-b border-line px-7 py-6">
          <h2 className="display text-4xl">Сагс <span className="opacity-40">({count})</span></h2>
          <button onClick={() => setOpen(false)} aria-label="Хаах" className="grid size-10 place-items-center rounded-full bg-raised transition hover:scale-105"><X size={18} strokeWidth={2.5} /></button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-line px-7 py-4">
            <p className="text-xs text-muted">{total >= FREE_SHIPPING ? <span className="font-bold text-success">Таны хүргэлт үнэгүй боллоо ✦</span> : <>Үнэгүй хүргэлтэд <strong className="text-ivory">{money(FREE_SHIPPING - total)}</strong> дутуу</>}</p>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-raised"><div className="h-full rounded-full bg-bg transition-all duration-700" style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        <div className="flex-1 overflow-auto px-7 py-2">
          {items.length === 0 ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-raised"><ShoppingBag size={26} strokeWidth={2} /></span>
              <h3 className="display mt-2 text-3xl">Таны сагс хоосон байна</h3>
              <p className="text-sm text-muted">Өөрт таалагдсан бүтээгдэхүүнээ сонгоорой.</p>
              <button className="btn-primary mt-4" onClick={() => go('/products')}>Дэлгүүр үзэх</button>
            </div>
          ) : items.map((p) => (
            <div key={p.id} className="flex gap-4 border-b border-line py-5 last:border-0">
              <span className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl" style={{ backgroundColor: toneFor(p.category_id).panel }}>
                {p.cutout_url
                  ? <img src={p.cutout_url} alt={p.name} className="cutout absolute inset-x-2 bottom-2 top-2 !h-[calc(100%-16px)] !w-[calc(100%-16px)] drop-shadow-md" />
                  : <img src={p.image_url} alt={p.name} className="size-full object-cover" />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <strong className="truncate text-sm font-semibold">{p.name}</strong>
                <span className="mt-1 font-display text-xl">{money(p.price)}</span>
                <div className="mt-auto flex items-center gap-3 text-sm">
                  <div className="flex items-center rounded-full bg-raised">
                    <button className="grid size-8 place-items-center text-muted hover:text-ivory" onClick={() => changeQty(p.id, -1)} aria-label="Нэгээр хасах"><Minus size={13} /></button>
                    <span className="w-6 text-center">{p.quantity}</span>
                    <button className="grid size-8 place-items-center text-muted hover:text-ivory disabled:opacity-30" disabled={p.quantity >= p.stock} onClick={() => changeQty(p.id, 1)} aria-label="Нэгээр нэмэх"><Plus size={13} /></button>
                  </div>
                </div>
              </div>
              <button className="self-start text-muted transition hover:text-danger" onClick={() => remove(p.id)} aria-label="Сагснаас хасах"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line px-7 py-6">
            <div className="flex items-baseline justify-between"><span className="text-sm text-muted">Нийт дүн</span><strong className="font-display text-4xl font-normal">{money(total)}</strong></div>
            <button className="btn-primary mt-5 w-full py-4" onClick={() => go('/checkout')}>Захиалга үргэлжлүүлэх <ArrowRight size={16} /></button>
          </div>
        )}
      </aside>
    </div>
  )
}
