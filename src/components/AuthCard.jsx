// Нэвтрэлтийн хуудсуудын нийтлэг хүрээ: зүүн талд хөвж буй 3D бараа, баруун талд форм
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="container-x grid min-h-[calc(100vh-112px)] items-stretch gap-6 py-10 lg:grid-cols-2">
      <div className="@container relative hidden overflow-hidden rounded-[32px] bg-panel text-ivory lg:block">
        <span aria-hidden className="absolute inset-x-0 top-[8%] select-none text-center font-display text-[30cqw] leading-none" style={{ color: 'color-mix(in srgb, var(--panel) 80%, #000)' }}>BLOOM</span>
        <span aria-hidden className="absolute bottom-[19%] left-1/2 h-8 w-1/3 -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl" />
        <span className="absolute inset-x-[24%] bottom-[22%] top-[30%] animate-float"><img src="/cutouts/p3.webp" alt="" className="cutout" /></span>
        <div className="absolute bottom-10 left-10 right-10">
          <p className="eyebrow">Bloom Beauty</p>
          <p className="display mt-3 text-5xl">Өөртөө зарцуулах жижигхэн аз жаргал</p>
        </div>
      </div>
      <div className="card flex items-center justify-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-sm animate-fade-up">
          <h1 className="display text-5xl md:text-6xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
