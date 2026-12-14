import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const POINTS = [
  ['Асуудал', 'Гоо сайхны бүтээгдэхүүнийг ихэвчлэн сошиал хуудсаар зардаг — үнэ, нөөц, жинхэнэ эсэх тодорхойгүй, төлбөрөө гараар шилжүүлж, захиалгаа хянах боломжгүй.'],
  ['Шийдэл', 'Bloom Beauty-д брэнд, ангилал, үнээр хайж харьцуулж, бусдын сэтгэгдлийг уншаад, QPay QR-аар шууд төлнө. Төлбөр орж ирмэгц захиалга автоматаар баталгаажна.'],
  ['Дэлгүүр эрхлэгчид', 'Админ самбараас бүтээгдэхүүн, нөөц, захиалга, хэрэглэгч, төлбөрөө нэг дороос удирдаж, орлогын статистикаа график хэлбэрээр хянана.'],
]

export default function About() {
  return (
    <div className="container-x max-w-5xl py-16 text-white">
      <p className="eyebrow-white animate-fade-up">About Bloom</p>
      <h1 className="display mt-4 animate-fade-up text-6xl md:text-[110px]">Ил тод, найдвартай гоо сайхны дэлгүүр</h1>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {POINTS.map(([title, text], i) => (
          <div key={title} className="card p-7 text-ivory">
            <span className="font-display text-5xl text-bg">0{i + 1}</span>
            <h2 className="display mt-3 text-3xl">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ivory/75">{text}</p>
          </div>
        ))}
      </div>
      <Link to="/products" className="btn-white mt-12 px-8 py-4">Дэлгүүр хэсэх <ArrowRight size={16} strokeWidth={2.5} /></Link>
    </div>
  )
}
