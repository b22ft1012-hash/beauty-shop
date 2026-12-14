import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, QrCode } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { FREE_SHIPPING, money } from '../lib/format'
import { EmptyState, PageHeader } from '../components/ui'
import { toneFor } from '../lib/theme'
import CheckoutSteps from '../components/CheckoutSteps'

export default function Checkout() {
  const { profile } = useAuth()
  const { items, total, clear } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Профайлд утас хадгалсан бол автоматаар бөглөнө
  useEffect(() => {
    if (profile?.phone) Promise.resolve().then(() => setPhone((p) => p || profile.phone))
  }, [profile])

  function validate() {
    const next = {}
    if (!/^\d{8}$/.test(phone.trim())) next.phone = 'Утасны дугаар 8 оронтой байна'
    if (address.trim().length < 10) next.address = 'Хүргэлтийн хаягаа дэлгэрэнгүй бичнэ үү'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function placeOrder(e) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    // Зөвхөн id, тоо ширхэгийг илгээнэ — үнийг create_order() функц өгөгдлийн сангаас тооцоолно
    const payload = items.map((i) => ({ product_id: i.id, quantity: i.quantity }))
    const { data: orderId, error } = await supabase.rpc('create_order', { items: payload, p_phone: phone, p_address: address })
    setSaving(false)
    if (error) return toast.error(error.message)
    clear()
    toast.success(`Захиалга #${orderId} үүслээ — QPay-ээр төлнө үү`)
    navigate(`/pay/${orderId}`)
  }

  if (items.length === 0) return (
    <div className="container-x max-w-xl py-24">
      <EmptyState title="Сагс хоосон байна" text="Захиалга хийхийн тулд бүтээгдэхүүн сонгоно уу." action={<Link to="/products" className="btn-primary">Дэлгүүр үзэх</Link>} />
    </div>
  )

  return (
    <div className="container-x max-w-[1080px] py-14">
      <CheckoutSteps step={1} />
      <PageHeader eyebrow="Checkout" title="Захиалга баталгаажуулах" />
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={placeOrder} className="card flex flex-col gap-5 p-7" noValidate>
          <h2 className="display text-3xl">Хүргэлтийн мэдээлэл</h2>
          <div>
            <label className="label" htmlFor="phone">Утасны дугаар</label>
            <input id="phone" inputMode="numeric" maxLength={8} className="input" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="99112233" aria-invalid={Boolean(errors.phone)} />
            {errors.phone && <p className="field-error">{errors.phone}</p>}
          </div>
          <div>
            <label className="label" htmlFor="address">Хүргэлтийн хаяг</label>
            <textarea id="address" className="input min-h-28" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Дүүрэг, хороо, байр, орц, тоот" aria-invalid={Boolean(errors.address)} />
            {errors.address && <p className="field-error">{errors.address}</p>}
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-raised px-4 py-3.5 text-xs leading-relaxed text-ivory/80">
            <QrCode size={18} className="mt-0.5 shrink-0" />
            Дараагийн алхамд QPay нэхэмжлэх үүснэ. Банкны апп-аар QR уншуулж төлөхөд захиалга автоматаар «Төлөгдсөн» болно.
          </div>
          <button className="btn-primary w-full py-4" disabled={saving}>
            <Lock size={15} /> {saving ? 'Захиалж байна...' : `Захиалах · ${money(total)}`}
          </button>
        </form>

        <aside className="card h-fit p-7">
          <h2 className="display text-3xl">Таны сагс</h2>
          <ul className="mt-5 flex flex-col gap-4">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 text-sm">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl" style={{ backgroundColor: toneFor(i.category_id).panel }}>{i.cutout_url ? <img src={i.cutout_url} alt="" className="cutout absolute inset-1.5 !size-[calc(100%-12px)] drop-shadow" /> : <img src={i.image_url} alt="" className="size-full object-cover" />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate">{i.name}</span><span className="text-xs text-muted">× {i.quantity}</span></span>
                <strong className="font-semibold">{money(i.price * i.quantity)}</strong>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-between border-t border-line pt-4 text-sm text-muted"><span>Хүргэлт</span><span className={total >= FREE_SHIPPING ? 'font-bold text-success' : ''}>{total >= FREE_SHIPPING ? 'Үнэгүй' : 'Тооцоогоор'}</span></div>
          <div className="mt-3 flex items-baseline justify-between"><span className="text-sm text-muted">Нийт</span><span className="font-display text-4xl">{money(total)}</span></div>
        </aside>
      </div>
    </div>
  )
}
