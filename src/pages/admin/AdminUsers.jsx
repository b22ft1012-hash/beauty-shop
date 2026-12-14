import { useCallback, useEffect, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, money } from '../../lib/format'
import { AdminTitle, EmptyState, ErrorState, Spinner } from '../../components/ui'
import ConfirmDialog from '../../components/ConfirmDialog'

// Хэрэглэгчийн удирдлага. Имэйл auth.users-д байдаг тул admin_users() RPC (зөвхөн админ) ашиглана.
export default function AdminUsers() {
  const { user } = useAuth()
  const toast = useToast()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const [pending, setPending] = useState(null) // { user, role }
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_users')
    setError(Boolean(error))
    setUsers(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { Promise.resolve().then(load) }, [load])

  async function applyRole() {
    setBusy(true)
    const { error } = await supabase.rpc('set_user_role', { target: pending.user.id, new_role: pending.role })
    setBusy(false)
    setPending(null)
    if (error) return toast.error(error.message)
    toast.success('Эрх шинэчлэгдлээ')
    load()
  }

  const filtered = users.filter((u) => `${u.full_name} ${u.email}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <AdminTitle title="Хэрэглэгч" text={`${users.length} бүртгэлтэй хэрэглэгч`}>
        <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-muted">
          <Search size={15} />
          <input className="w-52 bg-transparent text-sm text-ivory outline-none" placeholder="Нэр, имэйлээр хайх..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </AdminTitle>

      {loading && <Spinner />}
      {error && <ErrorState onRetry={load} />}
      {!loading && !error && filtered.length === 0 && <EmptyState icon={Users} title="Хэрэглэгч олдсонгүй" />}
      {!loading && filtered.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr><th className="p-4">Хэрэглэгч</th><th>Бүртгүүлсэн</th><th>Захиалга</th><th>Нийт худалдан авалт</th><th className="p-4">Эрх</th></tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-t border-line">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bg font-display text-lg text-white">{(u.full_name || u.email).charAt(0).toUpperCase()}</span>
                      <div className="min-w-0"><strong className="block font-semibold">{u.full_name || '—'}</strong><span className="text-xs text-muted">{u.email}</span></div>
                    </div>
                  </td>
                  <td className="text-muted">{formatDate(u.created_at)}</td>
                  <td>{u.order_count}</td>
                  <td className="font-semibold">{money(u.total_spent)}</td>
                  <td className="p-4">
                    <select value={u.role} disabled={u.id === user.id} onChange={(e) => setPending({ user: u, role: e.target.value })} aria-label={`${u.email} эрх`}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold outline-none disabled:opacity-60 ${u.role === 'admin' ? 'border-gold/40 bg-gold/10 text-gold' : 'border-line bg-raised text-ivory/80'}`}>
                      <option value="user" className="bg-surface text-ivory">Хэрэглэгч</option>
                      <option value="admin" className="bg-surface text-ivory">Админ</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog open={Boolean(pending)} busy={busy} confirmText="Тийм, солих" title="Эрх солих уу?"
        text={`${pending?.user.email} хэрэглэгчийн эрхийг «${pending?.role === 'admin' ? 'Админ' : 'Хэрэглэгч'}» болгоно.`}
        onConfirm={applyRole} onCancel={() => setPending(null)} />
    </div>
  )
}
