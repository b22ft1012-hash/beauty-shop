import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../context/ToastContext'
import { money } from '../../lib/format'
import { AdminTitle, EmptyState, ErrorState, Spinner } from '../../components/ui'
import ConfirmDialog from '../../components/ConfirmDialog'

export default function AdminProducts() {
  const toast = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('product_list').select('*').order('created_at', { ascending: false })
    setError(Boolean(error))
    setProducts(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { Promise.resolve().then(load) }, [load])

  async function toggleActive(p) {
    const { error } = await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id)
    if (error) return toast.error(error.message)
    toast.success(p.is_active ? 'Бүтээгдэхүүнийг нууллаа' : 'Бүтээгдэхүүнийг нийтэллээ')
    load()
  }

  async function confirmDelete() {
    setDeleting(true)
    const { error } = await supabase.from('products').delete().eq('id', toDelete.id)
    setDeleting(false)
    setToDelete(null)
    // Захиалгад орсон бүтээгдэхүүнийг устгах боломжгүй (foreign key) — оронд нь нууна
    if (error) return toast.error(error.code === '23503' ? 'Захиалгад орсон тул устгах боломжгүй. "Нуух" товчийг ашиглана уу.' : error.message)
    toast.success('Бүтээгдэхүүн устгагдлаа')
    load()
  }

  const filtered = products.filter((p) => `${p.name} ${p.brand_name}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <AdminTitle title="Бүтээгдэхүүн" text={`${products.length} бүтээгдэхүүн · нэмэх, засах, нуух, устгах`}>
        <Link to="/admin/products/new" className="btn-primary"><Plus size={16} /> Шинэ бүтээгдэхүүн</Link>
      </AdminTitle>
      <input className="input mb-5 max-w-sm rounded-full" placeholder="Нэр, брэндээр хайх..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Бүтээгдэхүүн хайх" />

      {loading && <Spinner />}
      {error && <ErrorState onRetry={load} />}
      {!loading && !error && filtered.length === 0 && <EmptyState title="Бүтээгдэхүүн олдсонгүй" />}

      {!loading && filtered.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr><th className="p-4">Бүтээгдэхүүн</th><th>Ангилал</th><th>Үнэ</th><th>Нөөц</th><th>Төлөв</th><th className="p-4 text-right">Үйлдэл</th></tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-line transition hover:bg-raised/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={p.cutout_url || p.image_url} alt="" className={`size-12 rounded-2xl ${p.cutout_url ? "bg-raised object-contain p-1" : "object-cover"}`} />
                      <div><strong className="block font-semibold">{p.name}</strong><span className="text-xs text-muted">{p.brand_name}</span></div>
                    </div>
                  </td>
                  <td className="text-ivory/80">{p.category_name}</td>
                  <td>{money(p.price)}</td>
                  <td className={p.stock <= 5 ? 'font-semibold text-warn' : ''}>{p.stock}</td>
                  <td>
                    <button onClick={() => toggleActive(p)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${p.is_active ? 'bg-success/10 text-success ring-success/25' : 'bg-raised text-muted ring-line'}`}>
                      {p.is_active ? 'Нийтлэгдсэн' : 'Нуусан'}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link to={`/admin/products/${p.id}/edit`} className="grid size-9 place-items-center rounded-full border border-line transition hover:border-gold hover:text-gold" aria-label="Засах"><Pencil size={15} /></Link>
                      <button onClick={() => setToDelete(p)} className="grid size-9 place-items-center rounded-full border border-danger/30 text-danger transition hover:bg-danger/10" aria-label="Устгах"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog open={Boolean(toDelete)} busy={deleting} title="Бүтээгдэхүүн устгах уу?"
        text={`"${toDelete?.name}" бүтээгдэхүүнийг бүр мөсөн устгана. Энэ үйлдлийг буцаах боломжгүй.`}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  )
}
