import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center text-white">
      <p className="display text-[clamp(140px,30vw,320px)]">404</p>
      <h1 className="display mt-2 text-5xl">Хуудас олдсонгүй</h1>
      <p className="mt-3 text-sm font-medium text-white/90">Таны хайсан хуудас байхгүй эсвэл зөөгдсөн байна.</p>
      <Link to="/" className="btn-white mt-8">Нүүр хуудас руу</Link>
    </div>
  )
}
