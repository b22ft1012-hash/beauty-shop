import { useEffect } from 'react'

// Ангилал бүр өөрийн өнгөтэй. Хуудасны дэвсгэр (--page) болон өнгөт карт (--panel) эндээс авна.
// Зөөлөн, бага зэрэг бүдэг (dusty) өнгө — хэт тод биш, том цагаан гарчиг уншигдана.
export const TONES = {
  coral: { bg: '#e2836a', panel: '#e79a86', word: 'SCENT' },
  green: { bg: '#74ae86', panel: '#8dbd9b', word: 'SKIN' },
  pink: { bg: '#cf86ab', panel: '#d99dbc', word: 'MAKEUP' },
  blue: { bg: '#6f9dd3', panel: '#89b0dc', word: 'HAIR' },
}

// categories.id → өнгө (шинэ ангилал нэмэгдвэл дарааллаар нь хуваарилна)
const BY_CATEGORY = { 1: 'green', 2: 'pink', 3: 'blue', 4: 'coral' }
const ORDER = ['green', 'pink', 'blue', 'coral']

export const DEFAULT_TONE = TONES.coral

export function toneFor(categoryId) {
  if (!categoryId) return DEFAULT_TONE
  return TONES[BY_CATEGORY[categoryId] ?? ORDER[categoryId % ORDER.length]]
}

function apply(tone) {
  const root = document.documentElement.style
  root.setProperty('--page', tone.bg)
  root.setProperty('--panel', tone.panel)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', tone.bg)
}

// Хуудас өөрийн өнгийг тохируулна; хуудаснаас гарахад үндсэн өнгө рүү буцна
export function usePageTone(tone) {
  const { bg, panel } = tone || DEFAULT_TONE
  useEffect(() => {
    apply({ bg, panel })
    return () => apply(DEFAULT_TONE)
  }, [bg, panel])
}

// Өгөгдсөн өнгөнөөс арай бараан аяс (ghost үгэнд)
export const shade = (hex, keep = 80) => `color-mix(in srgb, ${hex} ${keep}%, #000)`

// Бараа: дэвсгэргүй зураг байвал түүнийг, үгүй бол энгийн зургийг
export const productImage = (p) => p?.cutout_url || p?.image_url
