import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, QrCode } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatDateTime, money } from '../../lib/format'
import { AdminTitle, EmptyState, ErrorState, Spinner, StatusBadge } from '../../components/ui'

// QPay төлбөрийн бүртгэл: нэхэмжлэх үүссэн болон төлөгдсөн захиалгууд
export default function AdminPayments() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('orders')
        .select('id, status, total, created_at, paid_at, invoice_id, qpay_payment_id, profiles(full_name)')
        .or('invoice_id.not.is.null,paid_at.not.is.null')
        .order('created_at', { ascending: false })
      setError(Boolean(error))
      setRows(data || [])
      setLoading(false)
    }
    load()
    // Webhook төлбөрийг баталгаажуулмагц энэ хүснэгт шинэчлэгдэнэ
    const ch = supabase.channel('admin-payments')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  const summary = useMemo(() => {
    const paid = rows.filter((r) => r.paid_at)
    return {
      paidSum: paid.reduce((s, r) => s + r.total, 0),
      paidCount: paid.length,
      waiting: rows.filter((r) => !r.paid_at && r.status === 'pending').length,
      qpayCount: rows.filter((r) => r.invoice_id).length,
    }
  }, [rows])

  return (
    <div>
      <AdminTitle title="Төлбөр" text="QPay нэхэмжлэх ба төлөгдсөн гүйлгээнүүд (webhook-оор автоматаар шинэчлэгдэнэ)" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[[CheckCircle2, 'Төлөгдсөн дүн', money(summary.paidSum), `${summary.paidCount} гүйлгээ`],
          [Clock, 'Төлбөр хүлээж буй', summary.waiting, 'Нэхэмжлэх үүссэн'],
          [QrCode, 'QPay нэхэмжлэх', summary.qpayCount, 'Нийт үүссэн']].map(([Icon, l, v, sub]) => (
          <div key={l} className="card flex items-start gap-4 p-5">
            <span className="grid size-10 place-items-center rounded-full bg-bg text-white"><Icon size={18} /></span>
            <div><p className="text-xs text-muted">{l}</p><p className="display mt-1 text-3xl">{v}</p><p className="text-[11px] text-muted">{sub}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        {loading && <Spinner />}
        {error && <ErrorState />}
        {!loading && !error && rows.length === 0 && <EmptyState icon={QrCode} title="Төлбөр алга" text="Хэрэглэгч QPay нэхэмжлэх үүсгэмэгц энд харагдана." />}
        {!loading && rows.length > 0 && (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-line text-left text-xs text-muted">
                <tr><th className="p-4">Захиалга</th><th>Хэрэглэгч</th><th>Дүн</th><th>Эх үүсвэр</th><th>Төлсөн огноо</th><th className="p-4">Төлөв</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="p-4 font-semibold">#{r.id}</td>
                    <td>{r.profiles?.full_name || '—'}</td>
                    <td className="font-semibold">{money(r.total)}</td>
                    <td className="text-xs">
                      {r.qpay_payment_id === 'DEMO-SEED'
                        ? <span className="text-muted">Туршилтын өгөгдөл</span>
                        : <span className="inline-flex items-center gap-1 text-gold"><QrCode size={13} /> QPay</span>}
                    </td>
                    <td className="text-muted">{r.paid_at ? formatDateTime(r.paid_at) : '—'}</td>
                    <td className="p-4"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
