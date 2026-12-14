import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Heart, QrCode, ShieldCheck, ShoppingBag, Star, Trash2, Truck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useFavorites } from '../hooks/useFavorites'
import { formatDate, money } from '../lib/format'
import { EmptyState, Spinner } from '../components/ui'
import ConfirmDialog from '../components/ConfirmDialog'
import { toneFor, usePageTone } from '../lib/theme'

function Stars({ value, onChange, size = 18, className = '' }) {
  return (
    <div className={`flex gap-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} од`} className={onChange ? 'transition hover:scale-110' : ''}>
          <Star size={size} fill={n <= value ? 'currentColor' : 'none'} strokeWidth={2} />
        </button>
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const cart = useCart()
  const toast = useToast()
  const favorites = useFavorites()

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  // Хуудасны өнгө = барааны ангиллын өнгө
  const tone = toneFor(product?.category_id)
  usePageTone(tone)

  const load = useCallback(async () => {
    const [p, r] = await Promise.all([
      supabase.from('product_list').select('*').eq('id', id).maybeSingle(),
      supabase.from('review_list').select('*').eq('product_id', id).order('created_at', { ascending: false }),
    ])
    setProduct(p.data)
    setReviews(r.data || [])
    setLoading(false)
  }, [id])

  useEffect(() => { Promise.resolve().then(load) }, [load])

  async function submitReview(e) {
    e.preventDefault()
    if (comment.trim().length < 3) return toast.error('Сэтгэгдэл дор хаяж 3 тэмдэгттэй байна')
    setSaving(true)
    const { error } = await supabase.from('reviews').insert({ product_id: Number(id), rating, comment: comment.trim() })
    setSaving(false)
    if (error) {
      return toast.error(error.code === '23505' ? 'Та энэ бүтээгдэхүүнд аль хэдийн үнэлгээ өгсөн байна' : error.message)
    }
    setComment('')
    toast.success('Үнэлгээ нэмэгдлээ. Баярлалаа!')
    load()
  }

  async function deleteReview() {
    const { error } = await supabase.from('reviews').delete().eq('id', deleteId)
    setDeleteId(null)
    if (error) return toast.error(error.message)
    toast.success('Сэтгэгдэл устгагдлаа')
    load()
  }

  if (loading) return <div className="text-white"><Spinner /></div>
  if (!product) return (
    <div className="container-x max-w-xl py-24"><EmptyState title="Бүтээгдэхүүн олдсонгүй" action={<Link to="/products" className="btn-outline">Дэлгүүр рүү буцах</Link>} /></div>
  )

  const isFav = favorites.ids.includes(product.id)
  const myReview = reviews.find((r) => r.user_id === user?.id)
  const inStock = product.stock > 0

  return (
    <div className="container-x py-8">
      <Link to={`/products?category=${product.category_id}`} className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white/85 transition hover:text-white"><ArrowLeft size={15} strokeWidth={2.5} /> {product.category_name}</Link>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        {/* 3D тайз: том ghost бичиг + хөвж буй бараа */}
        <div className="@container relative mx-auto aspect-square w-full max-w-[min(100%,72vh)] overflow-hidden">
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-[6%] select-none text-center font-display text-[28cqw] leading-none text-white">{tone.word}</span>
          {product.cutout_url ? (
            <>
              <span aria-hidden className="absolute bottom-[3%] left-1/2 h-[6%] w-[42%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl" />
              <span className="absolute inset-x-[20%] bottom-[7%] top-[22%] animate-float">
                <img src={product.cutout_url} alt={product.name} className="cutout" draggable={false} />
              </span>
            </>
          ) : (
            <img src={product.image_url} alt={product.name} className="absolute left-[8%] top-[20%] h-[76%] w-[84%] rounded-[28px] object-cover shadow-2xl" />
          )}
          {product.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-3.5 py-2 text-[10px] font-bold tracking-[0.15em] text-ivory">{product.tag}</span>}
        </div>

        <div className="flex animate-fade-up flex-col text-white lg:py-6">
          <span className="eyebrow-white">{product.brand_name}</span>
          <h1 className="display mt-3 text-5xl md:text-7xl">{product.name}</h1>
          {product.subtitle && <p className="mt-3 text-lg font-semibold text-white/90">{product.subtitle}</p>}
          <div className="mt-4 flex items-center gap-3 text-sm font-semibold">
            <Stars value={Math.round(product.avg_rating || 0)} size={16} />
            <span className="text-white/85">{product.avg_rating ? Number(product.avg_rating).toFixed(1) : '—'} · {product.review_count} үнэлгээ</span>
          </div>
          <div className="mt-6 flex items-baseline gap-4 border-y-2 border-white/25 py-5">
            <strong className="font-display text-6xl font-normal">{money(product.price)}</strong>
            {product.old_price && <s className="text-lg font-semibold text-white/70">{money(product.old_price)}</s>}
          </div>
          {product.description && <p className="mt-6 text-[15px] font-medium leading-relaxed text-white/95">{product.description}</p>}
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-white/15 px-4 py-3"><dt className="text-xs font-semibold uppercase tracking-wide text-white/75">Ангилал</dt><dd className="mt-0.5 font-bold">{product.category_name}</dd></div>
            <div className="rounded-2xl bg-white/15 px-4 py-3"><dt className="text-xs font-semibold uppercase tracking-wide text-white/75">Нөөц</dt><dd className="mt-0.5 font-bold">{inStock ? `${product.stock} ширхэг` : 'Дууссан'}</dd></div>
          </dl>
          <div className="mt-8 flex gap-3">
            <button className="btn-white flex-1 py-4" disabled={!inStock} onClick={() => { cart.add(product); toast.success('Сагсанд нэмэгдлээ') }}>
              <ShoppingBag size={18} strokeWidth={2.2} /> {inStock ? 'Сагсанд нэмэх' : 'Дууссан'}
            </button>
            <button className={`btn-round size-14 sm:size-14 ${isFav ? 'bg-white text-danger hover:bg-white' : ''}`} onClick={() => favorites.toggle(product)} aria-label="Хүслийн жагсаалт" aria-pressed={isFav}>
              <Heart size={20} strokeWidth={2.2} fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
          <ul className="mt-8 grid gap-3 text-xs font-semibold text-white/90 sm:grid-cols-3">
            {[[QrCode, 'QPay-ээр төлнө'], [Truck, '24 цагт хүргэлт'], [ShieldCheck, 'Жинхэнэ бүтээгдэхүүн']].map(([Icon, t]) => (
              <li key={t} className="flex items-center gap-2"><Icon size={16} strokeWidth={2.2} /> {t}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Үнэлгээ, сэтгэгдэл */}
      <section className="mt-24 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div className="card self-start p-7">
          <p className="eyebrow">Reviews</p>
          <h2 className="display mt-3 text-4xl">Үнэлгээ өгөх</h2>
          {!user && <p className="mt-4 text-sm text-muted"><Link to="/login" className="font-bold text-ivory underline underline-offset-4">Нэвтэрч</Link> үнэлгээ өгнө үү.</p>}
          {user && myReview && <p className="mt-4 text-sm text-muted">Та энэ бүтээгдэхүүнд үнэлгээ өгсөн байна. Баярлалаа!</p>}
          {user && !myReview && (
            <form onSubmit={submitReview} className="mt-6 flex flex-col gap-3">
              <Stars value={rating} onChange={setRating} size={26} />
              <textarea className="input min-h-32" maxLength={500} placeholder="Бүтээгдэхүүний талаарх сэтгэгдлээ бичнэ үү..." value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Сэтгэгдэл" />
              <span className="self-end text-xs text-muted">{comment.length}/500</span>
              <button className="btn-primary self-start" disabled={saving}>{saving ? 'Илгээж байна...' : 'Илгээх'}</button>
            </form>
          )}
        </div>
        <div>
          <h2 className="display text-5xl text-white">Сэтгэгдлүүд <span className="opacity-70">({reviews.length})</span></h2>
          {reviews.length === 0 && <p className="mt-4 text-sm font-medium text-white/90">Одоогоор сэтгэгдэл алга. Анхны сэтгэгдлийг та бичээрэй!</p>}
          <ul className="mt-6 flex flex-col gap-3">
            {reviews.map((r) => (
              <li key={r.id} className="card p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full font-display text-lg text-white" style={{ backgroundColor: tone.bg }}>{r.reviewer.charAt(0)}</span>
                    <div><strong className="block text-sm font-semibold">{r.reviewer}</strong><Stars value={r.rating} size={12} /></div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    {formatDate(r.created_at)}
                    {(r.user_id === user?.id || isAdmin) && <button onClick={() => setDeleteId(r.id)} aria-label="Сэтгэгдэл устгах" className="transition hover:text-danger"><Trash2 size={15} /></button>}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ivory/75">{r.comment}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ConfirmDialog open={Boolean(deleteId)} title="Сэтгэгдэл устгах уу?" text="Энэ үйлдлийг буцаах боломжгүй." onConfirm={deleteReview} onCancel={() => setDeleteId(null)} />
    </div>
  )
}
