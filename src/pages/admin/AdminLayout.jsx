import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Spinner } from '../../components/ui'
import { TONES, usePageTone } from '../../lib/theme'
import { CreditCard, LayoutDashboard, Package, ShoppingCart, Users } from 'lucide-react'

const tabs = [
  { to: '/admin', label: 'Тойм', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Бүтээгдэхүүн', icon: Package },
  { to: '/admin/orders', label: 'Захиалга', icon: ShoppingCart },
  { to: '/admin/payments', label: 'Төлбөр', icon: CreditCard },
  { to: '/admin/users', label: 'Хэрэглэгч', icon: Users },
]

export default function AdminLayout() {
  // Админ хэсэг цэнхэр өнгөтэй
  usePageTone(TONES.blue)
  return (
    <div className="container-x grid grid-cols-1 gap-8 py-10 lg:grid-cols-[220px_1fr]">
      <aside className="min-w-0">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow-white mb-5">Admin</p>
          <nav className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:flex-col lg:pb-0">
            {tabs.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-bold transition ${isActive ? 'bg-white text-ivory' : 'text-white hover:bg-white/15'}`}>
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <section className="min-w-0 animate-fade-up"><Suspense fallback={<div className="text-white"><Spinner /></div>}><Outlet /></Suspense></section>
    </div>
  )
}

