import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useFavorites } from '../hooks/useFavorites'
import ProductCard from '../components/ProductCard'
import Pagination from '../components/Pagination'
import { CardSkeleton, EmptyState, ErrorState } from '../components/ui'
import { DEFAULT_TONE, toneFor, usePageTone } from '../lib/theme'

const PAGE_SIZE = 9
const SORTS = {
  newest: { label: 'Шинэ нь эхэндээ', column: 'created_at', ascending: false },
  price_asc: { label: 'Үнэ өсөхөөр', column: 'price', ascending: true },
  price_desc: { label: 'Үнэ буурахаар', column: 'price', ascending: false },
  name: { label: 'Нэрээр (A–Z)', column: 'name', ascending: true },
}

export default function Products() {
  // Шүүлтүүдийг URL-д хадгална: /products?q=serum&category=1&page=2 гэх мэт хуваалцах боломжтой
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const minPrice = params.get('min') || ''
  const maxPrice = params.get('max') || ''
  const days = params.get('days') || ''
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reload, setReload] = useState(0)
  const [search, setSearch] = useState(q)
  const [showFilters, setShowFilters] = useState(false)

  // URL-ийн q өөрчлөгдвөл (толгойн хайлтаас ирэх гэх мэт) хайлтын талбарыг шинэчилнэ
  const [lastQ, setLastQ] = useState(q)
  if (q !== lastQ) { setLastQ(q); setSearch(q) }

  // Хуудасны өнгө: сонгосон ангиллын өнгө
  const tone = category ? toneFor(Number(category)) : DEFAULT_TONE
  usePageTone(tone)

  const cart = useCart()
  const toast = useToast()
  const favorites = useFavorites()

  useEffect(() => {
    supabase.from('categories').select('id, name').order('id').then(({ data }) => setCategories(data || []))
  }, [])

  // Шүүлт өөрчлөгдөх бүрт өгөгдлийн сангаас дахин татна (шүүлтийг сервер талд хийнэ)
  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(false)
      const s = SORTS[sort] || SORTS.newest
      let query = supabase.from('product_list').select('*', { count: 'exact' }).eq('is_active', true)

      const term = q.replace(/[,()%]/g, ' ').trim()
      if (term) query = query.or(`name.ilike.%${term}%,subtitle.ilike.%${term}%,brand_name.ilike.%${term}%`)
      if (category) query = query.eq('category_id', category)
      if (minPrice) query = query.gte('price', Number(minPrice))
      if (maxPrice) query = query.lte('price', Number(maxPrice))
      if (days) query = query.gte('created_at', new Date(Date.now() - Number(days) * 86400000).toISOString())

      const from = (page - 1) * PAGE_SIZE
      const { data, count, error } = await query.order(s.column, { ascending: s.ascending }).range(from, from + PAGE_SIZE - 1)
      if (!active) return
      if (error) setError(true)
      setProducts(data || [])
      setTotal(count || 0)
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [q, category, minPrice, maxPrice, days, sort, page, reload])

  // Нэг шүүлтийг солиход эхний хуудас руу буцна
  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  function submitSearch(e) {
    e.preventDefault()
    update('q', search.trim())
  }

  function clearAll() {
    setSearch('')
    setParams({})
  }

  function handleAdd(product) {
    cart.add(product)
    toast.success(`${product.name} сагсанд нэмэгдлээ`)
  }

  const hasFilters = q || category || minPrice || maxPrice || days
  const pageCount = Math.ceil(total / PAGE_SIZE)
  const chip = (active) => `rounded-full border-2 px-5 py-2 text-xs font-bold uppercase tracking-wide transition ${active ? 'border-white bg-white text-ivory' : 'border-white/70 text-white hover:border-white hover:bg-white/12'}`
  const categoryName = categories.find((c) => String(c.id) === category)?.name

  return (
    <div className="container-x py-12">
      {/* Гарчиг: том ghost бичгийн өмнө */}
      <div className="relative mb-10 animate-fade-up text-white">
        <span aria-hidden className="pointer-events-none absolute -top-6 left-0 select-none font-display text-[clamp(110px,22vw,300px)] leading-none text-white/15">{category ? tone.word : 'SHOP'}</span>
        <div className="relative pt-14 md:pt-24">
          <p className="eyebrow-white">Shop {category ? tone.word.toLowerCase() : 'all'}</p>
          <h1 className="display mt-3 text-6xl md:text-8xl">{categoryName || 'Дэлгүүр'}</h1>
          <p className="mt-3 max-w-xl text-sm font-medium text-white/90">Нэр, брэнд, ангилал, үнэ, огноогоор хайж шүүнэ үү.</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <form onSubmit={submitSearch} className="flex flex-1 items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-[0_20px_40px_-25px_rgba(0,0,0,0.4)]">
          <Search size={17} className="text-muted" />
          <input className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" placeholder="Нэр, брэндээр хайх..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Хайх" />
          <button className="btn-primary px-5 py-2.5">Хайх</button>
        </form>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-ghost px-4 py-2.5 lg:hidden" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}><SlidersHorizontal size={16} /> Шүүлтүүр</button>
          <select className="input w-auto rounded-full border-0 py-3 font-semibold" value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Эрэмбэлэх">
            {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={() => update('category', '')} className={chip(!category)}>Бүгд</button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => update('category', String(c.id))} className={chip(category === String(c.id))}>{c.name}</button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        {/* Шүүлтүүрийн самбар */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="card sticky top-28 flex flex-col gap-6 p-6 text-ivory">
            <p className="eyebrow">Шүүлтүүр</p>
            <div>
              <span className="label">Үнийн хязгаар (₮)</span>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min="0" className="input" value={minPrice} onChange={(e) => update('min', e.target.value)} placeholder="Доод" aria-label="Доод үнэ" />
                <input type="number" min="0" className="input" value={maxPrice} onChange={(e) => update('max', e.target.value)} placeholder="Дээд" aria-label="Дээд үнэ" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="days">Нэмэгдсэн огноо</label>
              <select id="days" className="input" value={days} onChange={(e) => update('days', e.target.value)}>
                <option value="">Бүх хугацаа</option>
                <option value="7">Сүүлийн 7 хоног</option>
                <option value="30">Сүүлийн 30 хоног</option>
              </select>
            </div>
            {hasFilters && <button className="btn-outline w-full" onClick={clearAll}><X size={15} /> Цэвэрлэх</button>}
          </div>
        </aside>

        <div>
          <p className="mb-6 text-xs font-bold uppercase tracking-[0.15em] text-white/90" aria-live="polite">{loading ? 'Хайж байна…' : `${total} бүтээгдэхүүн олдлоо`}</p>
          {error && <ErrorState onRetry={() => setReload((n) => n + 1)} />}
          {!loading && !error && products.length === 0 && (
            <EmptyState icon={Search} title="Илэрц олдсонгүй" text="Өөр түлхүүр үгээр хайх эсвэл шүүлтүүрээ цэвэрлэж үзнэ үү." action={<button className="btn-outline" onClick={clearAll}>Шүүлтүүр цэвэрлэх</button>} />
          )}
          {(loading || products.length > 0) && !error && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
              {loading ? <CardSkeleton count={6} /> : products.map((p) => (
                <ProductCard key={p.id} product={p} isFavorite={favorites.ids.includes(p.id)} onToggleFavorite={favorites.toggle} onAdd={handleAdd} />
              ))}
            </div>
          )}
          {!loading && <Pagination page={page} pageCount={pageCount} onChange={(p) => { update('page', String(p)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />}
        </div>
      </div>
    </div>
  )
}
