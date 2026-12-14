import { useEffect } from 'react'

// Ангилал бүр өөрийн өнгөтэй. Хуудасны дэвсгэр (--page) болон өнгөт карт (--panel) эндээс авна.
// Цагаан том текст уншигдахуйц байхаар pastel-ээс арай гүн өнгө сонгосон.
export const TONES = {
  coral: { bg: '#ee6a45', panel: '#f38a68', word: 'SCENT' },
  green: { bg: '#3fa45b', panel: '#5bb874', word: 'SKIN' },
  pink: { bg: '#d95a9c', panel: '#e57db2', word: 'MAKEUP' },
  blue: { bg: '#3b8beb', panel: '#5fa3f2', word: 'HAIR' },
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

// Бараа: дэвсгэргүй зураг байвал түүнийг, үгүй бол энгийн зургийг
export const productImage = (p) => p?.cutout_url || p?.image_url
