import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { supabase } from '../../lib/supabase'
import { ORDER_STATUS, formatDate, money } from '../../lib/format'
import { AdminTitle, ErrorState, Spinner, StatusBadge } from '../../components/ui'

// Цагаан карт дээрх график: нэг өнгө (админ хэсгийн цэнхэр), чимээгүй тэнхлэг
const BAR = '#4d7fbd'
const AXIS = { stroke: '#e8e3dd', tick: { fill: '#6d675f', fontSize: 11 } }
const DAYS = 30
const short = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}сая` : n >= 1e3 ? `${Math.round(n / 1e3)}мян` : n)

function ChartTooltip({ active, payload, label, format = money }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-2xl bg-ivory px-3.5 py-2.5 text-xs text-white shadow-xl">
      <p className="text-white/65">{label}</p>
      <p className="mt-0.5 font-bold">{format(payload[0].value)}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function load() {
      const [products, users, orders, items] = await Promise.all([
        supabase.from('products').select('id, stock'),
        supabase.from('profiles').select('id, created_at'),
        supabase.from('orders').select('id, status, total, created_at, paid_at, profiles(full_name)').order('created_at', { ascending: false }),
        supabase.from('order_items').select('quantity, unit_price, products(name), orders!inner(status)').in('orders.status', ['paid', 'shipped']),
      ])
      if (products.error || orders.error || users.error) return setError(true)
      setData({ products: products.data, users: users.data, orders: orders.data, items: items.data || [] })
    }
    load()
  }, [])

  // Статистикийг захиалгын өгөгдлөөс тооцоолно
  const stats = useMemo(() => {
    if (!data) return null
    const paidOrders = data.orders.filter((o) => o.status === 'paid' || o.status === 'shipped')
    const revenue = paidOrders.reduce((s, o) => s + o.total, 0)
    const active = data.orders.filter((o) => o.status !== 'cancelled').length

    // Сүүлийн 30 өдрийн орлого (өдөр бүрээр)
    const byDay = new Map()
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000)
      byDay.set(d.toISOString().slice(0, 10), 0)
    }
    paidOrders.forEach((o) => {
      const key = (o.paid_at || o.created_at).slice(0, 10)
      if (byDay.has(key)) byDay.set(key, byDay.get(key) + o.total)
    })
    const daily = [...byDay].map(([day, value]) => ({ day: day.slice(5).replace('-', '/'), value }))

    // Хамгийн их орлого авчирсан бүтээгдэхүүн
    const prodMap = {}
    data.items.forEach((it) => {
      const name = it.products?.name || '—'
      prodMap[name] = (prodMap[name] || 0) + it.quantity * it.unit_price
    })
    const top = Object.entries(prodMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)

    const newUsers = data.users.filter((u) => Date.now() - new Date(u.created_at) < DAYS * 86400000).length

    return {
      revenue,
      orders: data.orders.length,
      users: data.users.length,
      newUsers,
      avg: paidOrders.length ? Math.round(revenue / paidOrders.length) : 0,
      paidRate: active ? Math.round((paidOrders.length / active) * 100) : 0,
      lowStock: data.products.filter((p) => p.stock <= 5).length,
      byStatus: Object.keys(ORDER_STATUS).map((key) => ({ key, count: data.orders.filter((o) => o.status === key).length })),
      daily,
      top,
      recent: data.orders.slice(0, 6),
    }
  }, [data])

  if (error) return <ErrorState />
  if (!stats) return <Spinner />
  const maxStatus = Math.max(1, ...stats.byStatus.map((s) => s.count))

  const kpis = [
    ['Нийт орлого', money(stats.revenue), 'Төлөгдсөн + хүргэгдсэн'],
    ['Захиалга', stats.orders, `Төлбөрийн хувь ${stats.paidRate}%`],
    ['Хэрэглэгч', stats.users, `Сүүлийн 30 хоногт +${stats.newUsers}`],
    ['Дундаж захиалга', money(stats.avg), 'Төлөгдсөн захиалгаар'],
  ]

  return (
    <div>
      <AdminTitle title="Тойм" text="Захиалга, орлого, хэрэглэгчийн статистик" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map(([label, value, sub]) => (
          <div key={label} className="card p-5">
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-2 font-display text-3xl md:text-4xl">{value}</p>
            <p className="mt-1 text-[11px] text-muted">{sub}</p>
          </div>
        ))}
      </div>

      {stats.lowStock > 0 && (
        <p className="card mt-4 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium text-warn">
          <AlertTriangle size={16} /> {stats.lowStock} бүтээгдэхүүний нөөц 5-аас бага байна. <Link to="/admin/products" className="font-semibold underline underline-offset-4">Шалгах</Link>
        </p>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="card p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Орлого · сүүлийн 30 хоног</h2>
            <span className="text-xs text-muted">₮, өдрөөр</span>
          </div>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.daily} margin={{ top: 5, right: 5, left: 4, bottom: 0 }} barCategoryGap={3}>
                <CartesianGrid vertical={false} stroke="#efebe6" />
                <XAxis dataKey="day" {...AXIS} tickLine={false} interval={4} />
                <YAxis {...AXIS} tickLine={false} axisLine={false} tickFormatter={short} width={64} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(77,127,189,0.08)' }} />
                <Bar dataKey="value" fill={BAR} radius={[4, 4, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold">Захиалга төлвөөр</h2>
          <div className="mt-6 flex flex-col gap-5">
            {stats.byStatus.map((s) => (
              <div key={s.key}>
                <div className="flex justify-between text-sm"><span className="text-ivory/80">{ORDER_STATUS[s.key].label}</span><strong>{s.count}</strong></div>
                <div className="mt-2 h-2 rounded-full bg-raised">
                  <div className="h-full rounded-full transition-all" style={{ width: `${(s.count / maxStatus) * 100}%`, background: ORDER_STATUS[s.key].color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold">Шилдэг 5 бүтээгдэхүүн · орлогоор</h2>
          {stats.top.length === 0 ? <p className="mt-4 text-sm text-muted">Төлөгдсөн захиалга алга.</p> : (
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.top} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }} barCategoryGap={10}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" {...AXIS} axisLine={false} tickLine={false} width={150} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(77,127,189,0.06)' }} />
                  <Bar dataKey="value" fill={BAR} radius={[0, 4, 4, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Сүүлийн захиалгууд</h2>
            <Link to="/admin/orders" className="text-xs font-bold">Бүгд →</Link>
          </div>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {stats.recent.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0">
                  <td className="py-3 font-semibold">#{o.id}</td>
                  <td className="hidden text-muted sm:table-cell">{o.profiles?.full_name || '—'}</td>
                  <td className="text-muted">{formatDate(o.created_at)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="text-right">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
