// Мөнгөн дүнг 79,000₮ хэлбэрээр харуулна
export const money = (value) => new Intl.NumberFormat('mn-MN').format(value || 0) + '₮'

// Хөтчүүд mn-MN огнооны форматыг бүрэн дэмждэггүй тул гараар: 2026.12.13
const pad = (n) => String(n).padStart(2, '0')

export const formatDate = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
}

// 12.13 14:05
export const formatDateTime = (iso) => {
  const d = new Date(iso)
  return `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Захиалгын төлвийн нэр, өнгө (цагаан карт дээр). Өнгийг dataviz validator-оор шалгасан;
// төлөв бүр үргэлж бичигтэй (label) харагддаг тул зөвхөн өнгөнд найдахгүй.
export const ORDER_STATUS = {
  pending: { label: 'Хүлээгдэж буй', className: 'bg-warn/12 text-warn ring-1 ring-warn/30', color: '#b97a10' },
  paid: { label: 'Төлөгдсөн', className: 'bg-success/12 text-success ring-1 ring-success/30', color: '#2f9e5f' },
  shipped: { label: 'Хүргэлтэнд гарсан', className: 'bg-info/12 text-info ring-1 ring-info/30', color: '#3f7fd0' },
  delivered: { label: 'Хүргэгдсэн', className: 'bg-[#b04a9c]/12 text-[#9a3c88] ring-1 ring-[#b04a9c]/30', color: '#b04a9c' },
  cancelled: { label: 'Цуцлагдсан', className: 'bg-danger/12 text-danger ring-1 ring-danger/30', color: '#d9503c' },
}

// Захиалгын явцын дараалал (цуцлагдсанаас бусад)
export const ORDER_FLOW = ['pending', 'paid', 'shipped', 'delivered']
// Орлогод тооцогдох (төлөгдсөн) төлвүүд
export const PAID_STATUSES = ['paid', 'shipped', 'delivered']

export const FREE_SHIPPING = 150000
