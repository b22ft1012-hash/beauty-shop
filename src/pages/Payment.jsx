import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, ExternalLink, RefreshCw, Smartphone } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { money } from '../lib/format'
import { ErrorState, Spinner } from '../components/ui'
import CheckoutSteps from '../components/CheckoutSteps'

// QPay QR төлбөрийн хуудас: /pay/:id
// 1) create-invoice Edge Function (Botxon → QPay) нэхэмжлэх үүсгэж QR буцаана.
//    Нэг захиалгад нэг л нэхэмжлэх — хуудас дахин нээгдэхэд хадгалсан QR-ыг буцаана.
// 2) Төлөгдмөгц QPay → qpay-callback webhook захиалгыг 'paid' болгоно → Realtime-аар энэ дэлгэц шууд шинэчлэгдэнэ
// 3) Нөөц болгож 15 секунд тутамд check-payment дуудна (webhook алдагдсан үед)
// orderId → create-invoice хүсэлт (модулийн түвшинд тул StrictMode-ийн дахин mount-д ч хадгалагдана)
const pendingInvoices = new Map()

export default function Payment() {
  const { id } = useParams()
  const orderId = Number(id)
  const [invoice, setInvoice] = useState(null)
  const [error, setError] = useState('')
  const [paid, setPaid] = useState(false)
  const [checking, setChecking] = useState(false)

  const loadInvoice = useCallback(async (force = false) => {
    setError('')
    setInvoice(null)
    // Нэг захиалгад нэг л нэхэмжлэх: StrictMode-ийн давхар effect, хуудас дахин зурагдахад шинэ нэхэмжлэх үүсгэхгүй
    if (force || !pendingInvoices.has(orderId)) {
      pendingInvoices.set(orderId, supabase.functions.invoke('create-invoice', { body: { order_id: orderId } }))
    }
    const { data, error } = await pendingInvoices.get(orderId)
    if (error || data?.error) pendingInvoices.delete(orderId)
    if (error || data?.error) {
      // Аль хэдийн төлөгдсөн бол шууд амжилттай гэж харуулна
      const { data: order } = await supabase.from('orders').select('status').eq('id', orderId).single()
      if (['paid', 'shipped', 'delivered'].includes(order?.status)) return setPaid(true)
      return setError(data?.error || 'QR код үүсгэхэд алдаа гарлаа')
    }
    // Сервер нэхэмжлэх аль хэдийн төлөгдсөнийг илрүүлсэн бол шууд амжилттай гэж харуулна
    if (data?.paid) return setPaid(true)
    setInvoice(data)
  }, [orderId])

  const checkPayment = useCallback(async () => {
    setChecking(true)
    const { data } = await supabase.functions.invoke('check-payment', { body: { order_id: orderId } })
    setChecking(false)
    if (data?.paid) setPaid(true)
  }, [orderId])

  useEffect(() => { Promise.resolve().then(loadInvoice) }, [loadInvoice])

  // Realtime: webhook захиалгыг 'paid' болгомогц дэлгэц шинэчлэгдэнэ
  useEffect(() => {
    const channel = supabase.channel(`order-${orderId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        (payload) => { if (payload.new.status === 'paid') setPaid(true) })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [orderId])

  // Нөөц шалгалт: QR харагдаж байх үед 15 секунд тутамд
  useEffect(() => {
    if (!invoice || paid) return
    const t = setInterval(checkPayment, 15000)
    return () => clearInterval(t)
  }, [invoice, paid, checkPayment])

  if (paid) return (
    <div className="container-x max-w-xl py-16 text-center">
      <CheckoutSteps step={3} />
      <div className="card animate-fade-up px-8 py-14">
        <span className="mx-auto grid size-20 place-items-center rounded-full border border-success/40 bg-success/10 text-success"><Check size={36} /></span>
        <p className="eyebrow mt-8">Payment received</p>
        <h1 className="display mt-3 text-5xl">Төлбөр амжилттай</h1>
        <p className="mt-4 text-sm text-muted">Захиалга #{orderId} төлөгдлөө. Бид удахгүй хүргэлтэд гаргана.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/orders" className="btn-primary">Миний захиалга</Link>
          <Link to="/products" className="btn-outline">Дэлгүүр</Link>
        </div>
      </div>
    </div>
  )

  return (
    <div className="container-x max-w-[980px] py-14">
      <CheckoutSteps step={2} />
      {error && <ErrorState text={error} onRetry={() => loadInvoice(true)} />}
      {!error && !invoice && <Spinner text="QPay нэхэмжлэх үүсгэж байна..." />}

      {invoice && (
        <div className="grid animate-fade-up gap-6 md:grid-cols-[1fr_1.1fr]">
          <div className="card flex flex-col items-center p-8 text-center">
            <p className="eyebrow">QPay</p>
            <div className="mt-5 rounded-3xl bg-raised p-4">
              {invoice.qr_image
                ? <img src={invoice.qr_image} alt="QPay QR код" className="size-60" />
                : <div className="grid size-60 place-items-center text-sm text-black">QR алга</div>}
            </div>
            <p className="mt-6 text-xs text-muted">Нийт төлөх дүн</p>
            <p className="font-display text-6xl">{money(invoice.amount)}</p>
            {invoice.short_url && (
              <a href={invoice.short_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4">QPay хуудсаар төлөх <ExternalLink size={12} /></a>
            )}
          </div>

          <div className="card flex flex-col p-8">
            <h1 className="display text-4xl">Захиалга #{orderId}</h1>
            <div className="mt-4 flex items-center gap-2.5 text-sm text-ivory/80">
              <span className="size-2.5 animate-pulse-ring rounded-full bg-success" />
              Төлбөр хүлээж байна — төлөгдмөгц энэ дэлгэц автоматаар шинэчлэгдэнэ
            </div>
            <ol className="mt-8 flex flex-col gap-5 text-sm">
              {['Банкны апп-аа нээнэ (Khan, Golomt, TDB, State гэх мэт)', 'QPay / QR уншуулах хэсэгт орж кодыг уншуулна', 'Дүнг шалгаад баталгаажуулна'].map((t, i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bg text-xs font-bold text-white">{i + 1}</span>
                  <span className="pt-1 text-ivory/80">{t}</span>
                </li>
              ))}
            </ol>
            <button className="btn-outline mt-8 self-start" onClick={checkPayment} disabled={checking}>
              <RefreshCw size={15} className={checking ? 'animate-spin' : ''} /> Төлбөр шалгах
            </button>

            {/* Утсан дээрээс орсон бол банкны апп-ыг шууд нээх линкүүд */}
            {invoice.urls?.length > 0 && (
              <div className="mt-8 border-t border-line pt-6 md:hidden">
                <p className="mb-4 flex items-center gap-2 text-xs font-semibold"><Smartphone size={14} /> Эсвэл банкаа сонгоно уу</p>
                <div className="grid grid-cols-4 gap-3">
                  {invoice.urls.map((b) => (
                    <a key={b.name} href={b.link} className="flex flex-col items-center gap-1.5 text-center text-[10px] text-muted">
                      <img src={b.logo} alt="" className="size-12 rounded-xl" />
                      {b.name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
