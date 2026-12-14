import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, QrCode } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { formatDate, money } from '../lib/format'
import { EmptyState, ErrorState, PageHeader, Spinner, StatusBadge } from '../components/ui'
import OrderTracker from '../components/OrderTracker'

// Хэрэглэгчийн захиалгын түүх. RLS нь зөвхөн өөрийн захиалгыг буцаана.
export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    supabase.from('orders')
      .select('*, order_items(quantity, unit_price, products(name, image_url, cutout_url))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(true)
        setOrders(data || [])
        setLoading(false)
      })
  }, [user.id])

  return (
    <div className="container-x max-w-[960px] py-14">
      <PageHeader eyebrow="My orders" title="Миний захиалга" />
      {loading && <Spinner />}
      {error && <ErrorState />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState icon={Package} title="Захиалга алга" text="Та одоогоор захиалга хийгээгүй байна." action={<Link to="/products" className="btn-primary">Дэлгүүр хэсэх</Link>} />
      )}
      <div className="flex flex-col gap-4">
        {orders.map((o) => (
          <article key={o.id} className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
              <div className="flex items-baseline gap-3">
                <strong className="font-display text-3xl">#{o.id}</strong>
                <span className="text-xs text-muted">{formatDate(o.created_at)}</span>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="border-b border-line px-6 py-5"><OrderTracker order={o} /></div>
            <ul className="flex flex-col gap-3 px-6 py-5">
              {o.order_items.map((it, idx) => (
                <li key={idx} className="flex items-center gap-4 text-sm">
                  <img src={it.products?.cutout_url || it.products?.image_url} alt="" className={`size-12 rounded-2xl ${it.products?.cutout_url ? 'bg-raised object-contain p-1' : 'object-cover'}`} />
                  <span className="min-w-0 flex-1 truncate">{it.products?.name} <span className="text-muted">× {it.quantity}</span></span>
                  <span className="text-ivory/80">{money(it.unit_price * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-raised/40 px-6 py-4 text-sm">
              <span className="text-xs text-muted">Хүргэх хаяг: {o.address}</span>
              <div className="flex items-center gap-4">
                <strong className="font-display text-3xl">{money(o.total)}</strong>
                {o.status === 'pending' && <Link to={`/pay/${o.id}`} className="btn-primary px-5 py-2.5"><QrCode size={15} /> QPay-ээр төлөх</Link>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
