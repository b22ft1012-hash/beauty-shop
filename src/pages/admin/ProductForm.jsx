import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Box, ImagePlus, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../context/ToastContext'
import { Spinner } from '../../components/ui'
import { toneFor } from '../../lib/theme'

const MAX_SIZE = 2 * 1024 * 1024 // 2MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const CUTOUT_ALLOWED = ['image/png', 'image/webp'] // тунгалаг дэвсгэр хадгалдаг формат
const empty = { name: '', subtitle: '', description: '', category_id: '', brand_id: '', price: '', old_price: '', stock: '', tag: '', is_active: true }

// Нэг форм: шинээр нэмэх (/admin/products/new) болон засах (/admin/products/:id/edit)
export default function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState(empty)
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [imageUrl, setImageUrl] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  // 3D (дэвсгэргүй) зураг — заавал биш
  const [cutoutUrl, setCutoutUrl] = useState('')
  const [cutoutFile, setCutoutFile] = useState(null)
  const [cutoutPreview, setCutoutPreview] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => setCategories(data || []))
    supabase.from('brands').select('id, name').order('name').then(({ data }) => setBrands(data || []))
  }, [])

  // Засах үед хуучин утгыг ачаална
  useEffect(() => {
    if (!isEdit) return
    supabase.from('products').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      if (data) {
        setForm({
          name: data.name, subtitle: data.subtitle || '', description: data.description || '',
          category_id: String(data.category_id), brand_id: data.brand_id ? String(data.brand_id) : '',
          price: String(data.price), old_price: data.old_price ? String(data.old_price) : '',
          stock: String(data.stock), tag: data.tag || '', is_active: data.is_active,
        })
        setImageUrl(data.image_url || '')
        setCutoutUrl(data.cutout_url || '')
      }
      setLoading(false)
    })
  }, [id, isEdit])

  // Сонгосон зургийн урьдчилан харах URL-ийг үүсгэж, дараа нь чөлөөлнө
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    Promise.resolve().then(() => setPreview(url))
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!cutoutFile) return
    const url = URL.createObjectURL(cutoutFile)
    Promise.resolve().then(() => setCutoutPreview(url))
    return () => URL.revokeObjectURL(url)
  }, [cutoutFile])

  function handleCutout(e) {
    const selected = e.target.files[0]
    if (!selected) return
    if (!CUTOUT_ALLOWED.includes(selected.type)) return setErrors({ ...errors, cutout: 'Дэвсгэргүй зураг PNG эсвэл WEBP байна' })
    if (selected.size > MAX_SIZE) return setErrors({ ...errors, cutout: 'Зургийн хэмжээ 2MB-аас бага байх ёстой' })
    setErrors({ ...errors, cutout: undefined })
    setCutoutFile(selected)
  }

  function removeCutout() {
    setCutoutFile(null)
    setCutoutPreview('')
    setCutoutUrl('')
  }

  // Storage руу зураг оруулж нийтийн URL буцаана
  async function upload(f) {
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${f.name.split('.').pop()}`
    const { error } = await supabase.storage.from('product-images').upload(path, f)
    if (error) throw error
    return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  function handleFile(e) {
    const selected = e.target.files[0]
    if (!selected) return
    if (!ALLOWED.includes(selected.type)) return setErrors({ ...errors, image: 'Зөвхөн JPG, PNG, WEBP зураг оруулна уу' })
    if (selected.size > MAX_SIZE) return setErrors({ ...errors, image: 'Зургийн хэмжээ 2MB-аас бага байх ёстой' })
    setErrors({ ...errors, image: undefined })
    setFile(selected)
  }

  function validate() {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Нэр дор хаяж 2 тэмдэгттэй байна'
    if (!form.category_id) next.category_id = 'Ангилал сонгоно уу'
    if (!(Number(form.price) > 0)) next.price = 'Үнэ 0-ээс их байна'
    if (form.old_price && Number(form.old_price) <= Number(form.price)) next.old_price = 'Хуучин үнэ одоогийн үнээс их байх ёстой'
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) next.stock = 'Нөөц 0 эсвэл түүнээс их бүхэл тоо'
    if (!file && !imageUrl) next.image = 'Зураг оруулна уу'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return toast.error('Формын алдааг засна уу')
    setSaving(true)

    // 1. Шинэ зураг сонгосон бол Storage руу оруулна
    let finalUrl = imageUrl
    let finalCutout = cutoutUrl
    try {
      if (file) finalUrl = await upload(file)
      if (cutoutFile) finalCutout = await upload(cutoutFile)
    } catch (uploadError) {
      setSaving(false)
      return toast.error('Зураг оруулахад алдаа гарлаа: ' + uploadError.message)
    }

    // 2. Өгөгдөл бэлтгэх
    const payload = {
      name: form.name.trim(),
      subtitle: form.subtitle.trim() || null,
      description: form.description.trim() || null,
      category_id: Number(form.category_id),
      brand_id: form.brand_id ? Number(form.brand_id) : null,
      price: Number(form.price),
      old_price: form.old_price ? Number(form.old_price) : null,
      stock: Number(form.stock),
      tag: form.tag.trim() || null,
      is_active: form.is_active,
      image_url: finalUrl,
      cutout_url: finalCutout || null,
    }

    // 3. Хадгалах (RLS: зөвхөн админ бичих эрхтэй)
    const { error } = isEdit
      ? await supabase.from('products').update(payload).eq('id', id)
      : await supabase.from('products').insert(payload)
    setSaving(false)
    if (error) return toast.error(error.message)
    toast.success(isEdit ? 'Бүтээгдэхүүн шинэчлэгдлээ' : 'Бүтээгдэхүүн нэмэгдлээ')
    navigate('/admin/products')
  }

  if (loading) return <div className="text-white"><Spinner /></div>

  const err = (name) => errors[name] && <p className="field-error">{errors[name]}</p>

  return (
    <div>
      <Link to="/admin/products" className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white/85 transition hover:text-white"><ArrowLeft size={15} strokeWidth={2.5} /> Буцах</Link>
      <h1 className="display text-5xl text-white md:text-6xl">{isEdit ? 'Бүтээгдэхүүн засах' : 'Шинэ бүтээгдэхүүн'}</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-7 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="card grid content-start gap-5 self-start p-7 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="name">Нэр *</label><input id="name" name="name" className="input" value={form.name} onChange={handleChange} />{err('name')}</div>
          <div className="sm:col-span-2"><label className="label" htmlFor="subtitle">Товч тайлбар</label><input id="subtitle" name="subtitle" className="input" value={form.subtitle} onChange={handleChange} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="description">Дэлгэрэнгүй тайлбар</label><textarea id="description" name="description" rows={4} className="input" value={form.description} onChange={handleChange} /></div>
          <div>
            <label className="label" htmlFor="category_id">Ангилал *</label>
            <select id="category_id" name="category_id" className="input" value={form.category_id} onChange={handleChange}>
              <option value="">— Сонгох —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>{err('category_id')}
          </div>
          <div>
            <label className="label" htmlFor="brand_id">Брэнд</label>
            <select id="brand_id" name="brand_id" className="input" value={form.brand_id} onChange={handleChange}>
              <option value="">— Сонгох —</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="price">Үнэ (₮) *</label><input id="price" name="price" type="number" min="1" className="input" value={form.price} onChange={handleChange} />{err('price')}</div>
          <div><label className="label" htmlFor="old_price">Хуучин үнэ (₮)</label><input id="old_price" name="old_price" type="number" min="1" className="input" value={form.old_price} onChange={handleChange} />{err('old_price')}</div>
          <div><label className="label" htmlFor="stock">Нөөц *</label><input id="stock" name="stock" type="number" min="0" className="input" value={form.stock} onChange={handleChange} />{err('stock')}</div>
          <div><label className="label" htmlFor="tag">Шошго</label><input id="tag" name="tag" className="input" placeholder="NEW, -20%" value={form.tag} onChange={handleChange} /></div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="size-4 accent-[#151413]" /> Дэлгүүрт нийтлэх</label>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card p-5">
            <p className="label">Зураг *</p>
            <div className="aspect-square overflow-hidden rounded-2xl border-2 border-dashed border-line bg-raised">
              {(preview || imageUrl)
                ? <img src={preview || imageUrl} alt="Урьдчилан харах" className="size-full object-cover" />
                : <div className="grid size-full place-items-center text-muted"><ImagePlus size={34} strokeWidth={1.3} /></div>}
            </div>
            <label className="btn-outline mt-3 w-full cursor-pointer">
              <ImagePlus size={16} /> Зураг сонгох
              <input type="file" accept={ALLOWED.join(',')} onChange={handleFile} hidden />
            </label>
            <p className="mt-2 text-xs text-muted">JPG, PNG, WEBP · 2MB хүртэл</p>
            {err('image')}
          </div>
          <div className="card p-5">
            <p className="label">3D зураг (дэвсгэргүй)</p>
            <div className="relative aspect-square overflow-hidden rounded-2xl" style={{ backgroundColor: toneFor(Number(form.category_id)).panel }}>
              {(cutoutPreview || cutoutUrl)
                ? <img src={cutoutPreview || cutoutUrl} alt="3D зураг" className="cutout absolute inset-[10%] !size-[80%]" />
                : <div className="grid size-full place-items-center text-white"><Box size={34} strokeWidth={1.5} /></div>}
              {(cutoutPreview || cutoutUrl) && <button type="button" onClick={removeCutout} aria-label="3D зураг хасах" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white"><X size={15} /></button>}
            </div>
            <label className="btn-outline mt-3 w-full cursor-pointer">
              <Box size={16} /> PNG сонгох
              <input type="file" accept={CUTOUT_ALLOWED.join(',')} onChange={handleCutout} hidden />
            </label>
            <p className="mt-2 text-xs text-muted">Заавал биш · тунгалаг дэвсгэртэй PNG/WEBP · 2MB. Нүүр хуудасны 3D carousel, картанд харагдана.</p>
            {err('cutout')}
          </div>
          <button className="btn-primary w-full py-4" disabled={saving}>{saving ? 'Хадгалж байна...' : 'Хадгалах'}</button>
        </div>
      </form>
    </div>
  )
}
