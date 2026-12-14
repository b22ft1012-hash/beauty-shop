import { Link } from 'react-router-dom'
import { Logo } from './Header'

export default function Footer() {
  const col = 'flex flex-col gap-3.5 text-[13px] text-white/65'
  const head = 'mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white'
  return (
    <footer className="relative mt-24 overflow-hidden bg-ivory text-white">
      <div className="container-x grid grid-cols-2 gap-10 pb-10 pt-16 md:grid-cols-[2fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">Өөрийнхөөрөө гэрэлт. Жинхэнэ брэнд, QPay төлбөр, 24 цагийн хүргэлт.</p>
        </div>
        <div className={col}>
          <strong className={head}>Дэлгүүр</strong>
          <Link to="/products" className="hover:text-white">Бүх бүтээгдэхүүн</Link>
          <Link to="/favorites" className="hover:text-white">Хүслийн жагсаалт</Link>
          <Link to="/orders" className="hover:text-white">Миний захиалга</Link>
        </div>
        <div className={col}>
          <strong className={head}>Мэдээлэл</strong>
          <Link to="/about" className="hover:text-white">Бидний тухай</Link>
          <span>Хүргэлт · 24 цагт</span>
          <span>Төлбөр · QPay</span>
        </div>
        <div className={col}>
          <strong className={head}>Холбоо барих</strong>
          <span>Улаанбаатар, Монгол</span>
          <span>Даваа–Ням · 10:00–20:00</span>
        </div>
      </div>
      {/* Том "ghost" бичиг */}
      <p aria-hidden className="pointer-events-none select-none text-center font-display text-[clamp(90px,24vw,360px)] leading-[0.8] text-white/[0.06]">BLOOM.</p>
      <div className="container-x relative flex flex-col justify-between gap-2 border-t border-white/10 py-6 text-[11px] text-white/50 md:flex-row">
        <span>© 2026 Bloom Beauty · SWE334 бие даалтын төсөл</span>
        <span>Зургууд: Unsplash · Брэндийн нэрс нь тус брэндүүдийн өмч</span>
      </div>
    </footer>
  )
}
