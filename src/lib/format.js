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

// Захиалгын төлвийн нэр, өнгө (цагаан карт дээр)
export const ORDER_STATUS = {
  pending: { label: 'Хүлээгдэж буй', className: 'bg-warn/12 text-warn ring-1 ring-warn/30', color: '#c98f2c' },
  paid: { label: 'Төлөгдсөн', className: 'bg-success/12 text-success ring-1 ring-success/30', color: '#4fb477' },
  shipped: { label: 'Хүргэгдсэн', className: 'bg-info/12 text-info ring-1 ring-info/30', color: '#4a90d4' },
  cancelled: { label: 'Цуцлагдсан', className: 'bg-danger/12 text-danger ring-1 ring-danger/30', color: '#e0644e' },
}

export const FREE_SHIPPING = 150000
