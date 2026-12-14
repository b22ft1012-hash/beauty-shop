import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, LogOut, Menu, Package, Search, Shield, ShoppingBag, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { FREE_SHIPPING, money } from '../lib/format'

const links = [
  { to: '/', label: 'Нүүр', end: true },
  { to: '/products', label: 'Дэлгүүр' },
  { to: '/about', label: 'Бидний тухай' },
]

export function Logo({ className = '' }) {
  return (
    <span className={`font-display text-[30px] leading-none tracking-[0.04em] ${className}`}>
      BLOOM<span className="opacity-60">.</span>
    </span>
  )
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [query, setQuery] = useState('')
  const accountRef = useRef(null)
  const { user, profile, isAdmin, signOut } = useAuth()
  const { count, setOpen } = useCart()
  const navigate = useNavigate()

  // Цэсийн гадна дарахад хаана
  useEffect(() => {
    const close = (e) => accountRef.current && !accountRef.current.contains(e.target) && setAccountOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/products?q=${encodeURIComponent(query.trim())}`)
    setMenuOpen(false)
  }

  async function handleLogout() {
    await signOut()
    setAccountOpen(false)
    navigate('/')
  }

  const navClass = ({ isActive }) => `text-[12px] font-bold uppercase tracking-[0.18em] transition md:text-white ${isActive ? 'text-white md:underline md:decoration-2 md:underline-offset-[10px]' : 'text-white/80 hover:text-white'}`
  const itemClass = 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-ivory/85 transition hover:bg-raised hover:text-ivory'

  return (
    <>
      <div className="bg-ivory py-2 text-center text-[11px] font-semibold tracking-[0.18em] text-white">
        QPAY-ЭЭР ТӨЛНӨ · {money(FREE_SHIPPING)}-ӨӨС ДЭЭШ ХҮРГЭЛТ ҮНЭГҮЙ
      </div>
      <header className="sticky top-0 z-40 bg-bg/85 text-white backdrop-blur-xl transition-colors duration-700">
        <div className="container-x flex h-[72px] items-center gap-6">
          <button className="text-white md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Цэс нээх" aria-expanded={menuOpen}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" onClick={() => setMenuOpen(false)} aria-label="Bloom Beauty нүүр"><Logo /></Link>

          <nav className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-[72px] flex-col gap-6 bg-bg px-6 py-7 shadow-xl md:static md:shadow-none md:ml-10 md:flex md:flex-row md:gap-9 md:border-0 md:bg-transparent md:p-0`}>
            {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={navClass} onClick={() => setMenuOpen(false)}>{l.label}</NavLink>)}
            <form onSubmit={handleSearch} className="flex h-11 items-center gap-2 rounded-full bg-white px-4 text-muted md:hidden">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Бүтээгдэхүүн хайх..." className="w-full bg-transparent text-sm text-ivory outline-none" />
            </form>
          </nav>

          <div className="ml-auto flex items-center gap-5">
            <form onSubmit={handleSearch} className="hidden h-10 w-56 items-center gap-2.5 rounded-full bg-white/18 px-4 text-white transition focus-within:bg-white focus-within:text-muted lg:flex">
              <Search size={15} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Хайх..." aria-label="Бүтээгдэхүүн хайх" className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/75 focus:text-ivory focus:placeholder:text-muted" />
            </form>

            {user ? (
              <div className="relative" ref={accountRef}>
                <button onClick={() => setAccountOpen(!accountOpen)} aria-label="Хэрэглэгчийн цэс" aria-expanded={accountOpen}
                  className="grid size-9 place-items-center rounded-full bg-white font-display text-lg text-ivory transition hover:scale-105">
                  {(profile?.full_name || user.email).charAt(0).toUpperCase()}
                </button>
                {accountOpen && (
                  <div className="absolute right-0 top-12 w-64 animate-fade-up rounded-3xl bg-surface p-2 text-sm text-ivory shadow-2xl shadow-black/25">
                    <div className="px-3 py-3">
                      <p className="font-semibold">{profile?.full_name || 'Хэрэглэгч'}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    <Link to="/orders" className={itemClass} onClick={() => setAccountOpen(false)}><Package size={16} /> Миний захиалга</Link>
                    <Link to="/favorites" className={itemClass} onClick={() => setAccountOpen(false)}><Heart size={16} /> Хүслийн жагсаалт</Link>
                    {isAdmin && <Link to="/admin" className={`${itemClass} font-semibold`} onClick={() => setAccountOpen(false)}><Shield size={16} /> Админ самбар</Link>}
                    <div className="my-1 h-px bg-line" />
                    <button onClick={handleLogout} className={`${itemClass} w-full text-left text-danger hover:text-danger`}><LogOut size={16} /> Гарах</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" aria-label="Нэвтрэх" className="text-white transition hover:scale-110"><UserRound size={22} strokeWidth={2} /></Link>
            )}

            <button className="relative text-white transition hover:scale-110" onClick={() => setOpen(true)} aria-label={`Сагс, ${count} бараа`}>
              <ShoppingBag size={22} strokeWidth={2} />
              {count > 0 && <span className="absolute -right-2 -top-2 grid size-[18px] place-items-center rounded-full bg-white text-[10px] font-bold text-ivory">{count}</span>}
            </button>
          </div>
        </div>
      </header>
    </>
  )
}
