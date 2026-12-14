import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'

// Бүх хуудсанд нийтлэг толгой, хөл, сагс. Хуудас солигдоход дээш гүйлгэнэ.
export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <CartDrawer />
      {/* Хальсны ширхэгтэй бүрхүүл (зөвхөн чимэглэл) */}
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[35]" />
    </div>
  )
}
