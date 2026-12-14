import { useCallback, useEffect, useState } from 'react'
import { QrCode } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../context/ToastContext'
import { ORDER_STATUS, formatDate, money } from '../../lib/format'
import { AdminTitle, EmptyState, ErrorState, Spinner } from '../../components/ui'

export default function AdminOrders() {
  const toast = useToast()
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = useCallback(async () => {
    let query = supabase.from('orders').select('*, profiles(full_name), order_items(quantity)').order('created_at', { ascending: false })
    if (filter) query = query.eq('status', filter)
    const { data, error } = await query
    setError(Boolean(error))
    setOrders(data || [])
    setLoading(false)
  }, [filter])

  useEffect(() => { Promise.resolve().then(load) }, [load])

  // Realtime: төлбөр орж ирэхэд жагсаалт шууд шинэчлэгдэнэ
  useEffect(() => {
    const ch = supabase.channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [load])

  async function changeStatus(order, status) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', order.id)
    if (error) return toast.error(error.message)
    toast.success(`#${order.id} → ${ORDER_STATUS[status].label}`)
    load()
  }

  return (
    <div>
      <AdminTitle title="Захиалга" text="Төлөв солих, төлбөрийн мэдээллийг харах">
        <select className="input w-auto rounded-full" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Төлвөөр шүүх">
          <option value="">Бүх төлөв</option>
          {Object.entries(ORDER_STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
        </select>
      </AdminTitle>
      {loading && <Spinner />}
      {error && <ErrorState onRetry={load} />}
      {!loading && !error && orders.length === 0 && <EmptyState title="Захиалга алга" />}
      {!loading && orders.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr><th className="p-4">#</th><th>Огноо</th><th>Хэрэглэгч</th><th>Утас</th><th>Тоо</th><th>Дүн</th><th>QPay</th><th className="p-4">Төлөв</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-line transition hover:bg-raised/50">
                  <td className="p-4 font-semibold">{o.id}</td>
                  <td className="text-muted">{formatDate(o.created_at)}</td>
                  <td>{o.profiles?.full_name || '—'}</td>
                  <td className="text-muted">{o.phone}</td>
                  <td>{o.order_items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td className="font-semibold">{money(o.total)}</td>
                  <td>{o.invoice_id ? <span className="inline-flex items-center gap-1 text-xs text-gold" title={o.invoice_id}><QrCode size={13} /> Нэхэмжлэх</span> : <span className="text-xs text-muted">—</span>}</td>
                  <td className="p-4">
                    <select value={o.status} onChange={(e) => changeStatus(o, e.target.value)} aria-label={`#${o.id} төлөв`}
                      className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none ${ORDER_STATUS[o.status].className}`}>
                      {Object.entries(ORDER_STATUS).map(([k, s]) => <option key={k} value={k} className="bg-surface text-ivory">{s.label}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
