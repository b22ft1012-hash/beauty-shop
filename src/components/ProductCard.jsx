import { Link } from 'react-router-dom'
import { Heart, Plus, Star } from 'lucide-react'
import { money } from '../lib/format'
import { shade, toneFor } from '../lib/theme'

// Бүтээгдэхүүний карт: ангиллын өнгөтэй хавтан дээр дэвсгэргүй (3D) зураг хөвж харагдана.
// props: product, isFavorite, onToggleFavorite, onAdd
export default function ProductCard({ product, isFavorite, onToggleFavorite, onAdd }) {
  const outOfStock = product.stock <= 0
  const tone = toneFor(product.category_id)

  return (
    <article className="group min-w-0">
      <div className="@container relative aspect-[4/5] overflow-hidden rounded-[28px] ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_30px_50px_-28px_rgba(0,0,0,0.45)]"
        style={{ backgroundColor: tone.panel }}>
        <Link to={`/products/${product.id}`} aria-label={product.name} className="absolute inset-0">
          {product.cutout_url ? (
            <>
              <span aria-hidden className="absolute inset-x-0 top-[13%] select-none text-center font-display text-[24cqw] leading-none" style={{ color: shade(tone.panel, 82) }}>{tone.word}</span>
              <span aria-hidden className="absolute bottom-[6%] left-1/2 h-[5%] w-1/2 -translate-x-1/2 rounded-[50%] bg-black/25 blur-md" />
              <span className="absolute inset-x-[14%] bottom-[8%] top-[20%] transition duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.05]">
                <img src={product.cutout_url} alt={product.name} loading="lazy" draggable={false}
                  className={`cutout ${outOfStock ? 'opacity-50 grayscale' : ''}`} />
              </span>
            </>
          ) : (
            <img src={product.image_url} alt={product.name} loading="lazy"
              className={`size-full object-cover transition duration-700 group-hover:scale-[1.04] ${outOfStock ? 'opacity-50 grayscale' : ''}`} />
          )}
        </Link>
        {product.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-ivory">{product.tag}</span>}
        {outOfStock && <span className="absolute bottom-3 left-3 rounded-full bg-ivory px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-white">ДУУССАН</span>}
        <button onClick={() => onToggleFavorite(product)} aria-label={isFavorite ? 'Хүслийн жагсаалтаас хасах' : 'Хүслийн жагсаалтад нэмэх'} aria-pressed={isFavorite}
          className={`absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white transition hover:scale-110 ${isFavorite ? 'text-danger' : 'text-ivory'}`}>
          <Heart size={16} strokeWidth={2.2} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <button onClick={() => onAdd(product)} disabled={outOfStock} aria-label={`${product.name} сагсанд нэмэх`}
          className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-ivory text-white shadow-lg transition hover:scale-110 disabled:hidden md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </div>
      <div className="px-1 pt-4 text-ivory">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-ivory/55">{product.brand_name}</span>
        <h3 className="mt-1 truncate text-[15px] font-bold">
          <Link to={`/products/${product.id}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">{product.name}</Link>
        </h3>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <strong className="font-display text-2xl font-normal">{money(product.price)}</strong>
            {product.old_price && <s className="truncate text-xs text-ivory/50">{money(product.old_price)}</s>}
          </div>
          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-ivory/70">
            <Star size={12} fill="currentColor" />
            {product.avg_rating ? Number(product.avg_rating).toFixed(1) : '—'}
          </span>
        </div>
      </div>
    </article>
  )
}
