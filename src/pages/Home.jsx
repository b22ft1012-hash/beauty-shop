import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, QrCode, ShieldCheck, Truck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useFavorites } from '../hooks/useFavorites'
import { toneFor, usePageTone } from '../lib/theme'
import ProductCard from '../components/ProductCard'
import HeroCarousel from '../components/HeroCarousel'
import { CardSkeleton, ErrorState, Spinner } from '../components/ui'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [heroIndex, setHeroIndex] = useState(0)
  const cart = useCart()
  const toast = useToast()
  const favorites = useFavorites()

  useEffect(() => {
    async function load() {
      const [cats, prods, brs] = await Promise.all([
        supabase.from('categories').select('*').order('id'),
        supabase.from('product_list').select('*').eq('is_active', true).or('tag.is.null,tag.neq.TEST').order('created_at', { ascending: false }),
        supabase.from('brands').select('name').order('name'),
      ])
      if (cats.error || prods.error) setError(true)
      setCategories(cats.data || [])
      setProducts(prods.data || [])
      setBrands((brs.data || []).map((b) => b.name))
      setLoading(false)
    }
    load()
  }, [])

  // Hero: ангилал бүрээс дэвсгэргүй зурагтай нэг бараа (id-ээр эрэмбэлж)
  const heroItems = useMemo(() => {
    const byCat = new Map()
    ;[...products].sort((a, b) => a.id - b.id).forEach((p) => {
      if (p.cutout_url && !byCat.has(p.category_id)) byCat.set(p.category_id, p)
    })
    return [...byCat.values()].sort((a, b) => a.category_id - b.category_id)
  }, [products])

  // Ангилал бүрийн нүүр зураг: тухайн ангиллын эхний 3D бараа
  const categoryCutout = useMemo(() => Object.fromEntries(heroItems.map((p) => [p.category_id, p.cutout_url])), [heroItems])

  // Хуудасны өнгө нь hero дээрх идэвхтэй барааны ангиллыг дагана
  const heroTone = toneFor(heroItems[heroIndex]?.category_id)
  usePageTone(heroTone)
  const onHeroChange = useCallback((i) => setHeroIndex(i), [])

  function handleAdd(product) {
    cart.add(product)
    toast.success(`${product.name} сагсанд нэмэгдлээ`)
  }

  return (
    <>
      {loading ? <div className="grid h-[calc(100svh-104px)] place-items-center text-white"><Spinner /></div>
        : heroItems.length > 0 && <HeroCarousel items={heroItems} onChange={onHeroChange} />}

      {/* Брэндийн гүйдэг мөр */}
      {brands.length > 0 && (
        <div className="relative z-10 overflow-hidden bg-ivory py-5 text-white" aria-label="Брэндүүд">
          <div className="flex w-max animate-marquee items-center gap-10 pr-10">
            {[...brands, ...brands, ...brands, ...brands].map((b, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-3xl uppercase md:text-4xl">
                {b}<span className="text-xl opacity-40">✦</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {error && <div className="container-x py-10"><ErrorState /></div>}

      {/* Шинэ бүтээгдэхүүн */}
      <section className="container-x pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow-white">New arrivals</p>
            <h2 className="display mt-3 text-6xl text-white md:text-8xl">Шинээр ирсэн</h2>
          </div>
          <Link to="/products" className="btn-ghost">Бүгдийг үзэх <ArrowRight size={16} strokeWidth={2.5} /></Link>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {loading ? <CardSkeleton count={4} /> : products.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} isFavorite={favorites.ids.includes(p.id)} onToggleFavorite={favorites.toggle} onAdd={handleAdd} />
          ))}
        </div>
      </section>

      {/* Ангиллууд — өнгө бүр өөр */}
      {categories.length > 0 && (
        <section className="container-x pt-28">
          <p className="eyebrow-white">Discover</p>
          <h2 className="display mt-3 text-6xl text-white md:text-8xl">Ангиллаар сонгох</h2>
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.map((c, i) => {
              const t = toneFor(c.id)
              const img = categoryCutout[c.id]
              return (
                <Link key={c.id} to={`/products?category=${c.id}`}
                  className="@container group relative aspect-[3/4] overflow-hidden rounded-[28px] text-white ring-1 ring-white/30 transition duration-300 hover:-translate-y-1.5"
                  style={{ backgroundColor: t.bg }}>
                  <span aria-hidden className="absolute inset-x-0 top-[8%] select-none text-center font-display text-[26cqw] leading-none text-white/95">{t.word}</span>
                  {img
                    ? <span className="absolute inset-x-[18%] bottom-[16%] top-[26%] transition duration-500 group-hover:scale-[1.06]"><img src={img} alt="" className="cutout" /></span>
                    : <img src={c.image_url} alt="" className="absolute inset-0 size-full object-cover opacity-80 mix-blend-luminosity" />}
                  <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-2">
                    <span>
                      <span className="text-[11px] font-bold tracking-[0.2em] opacity-80">0{i + 1}</span>
                      <strong className="display mt-1 block text-2xl md:text-3xl">{c.name}</strong>
                    </span>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-white transition group-hover:bg-white group-hover:text-ivory"><ArrowRight size={18} strokeWidth={2.5} /></span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Амлалт ба давуу талууд */}
      <section className="container-x pt-28 text-white">
        <h2 className="display max-w-5xl text-[13vw] leading-[0.88] md:text-[120px]">Жинхэнэ. Хурдан. QPay.</h2>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {[[QrCode, 'QPay QR төлбөр', 'Бүх банкны апп-аар уншуулаад төлнө. Төлөгдмөгц захиалга автоматаар баталгаажна.'],
            [ShieldCheck, '100% жинхэнэ', 'Албан ёсны нийлүүлэгчээс татсан, баталгаат бүтээгдэхүүн.'],
            [Truck, 'Хурдан хүргэлт', 'Улаанбаатар хотод 24 цагийн дотор. 150,000₮-өөс дээш үнэгүй.']].map(([Icon, title, text]) => (
            <div key={title} className="flex gap-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-white"><Icon size={24} strokeWidth={2} /></span>
              <div>
                <h3 className="text-lg font-extrabold uppercase tracking-wide">{title}</h3>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-white/90">{text}</p>
              </div>
            </div>
          ))}
        </div>
        <Link to="/about" className="btn-white mt-14">Бидний тухай <ArrowRight size={16} strokeWidth={2.5} /></Link>
      </section>
    </>
  )
}
