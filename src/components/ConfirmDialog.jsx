import { AlertTriangle } from 'lucide-react'

// Устгахаас өмнө баталгаажуулах цонх
export default function ConfirmDialog({ open, title, text, confirmText = 'Устгах', onConfirm, onCancel, busy }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="card w-full max-w-sm animate-fade-up p-7 shadow-2xl">
        <span className="grid size-11 place-items-center rounded-full bg-danger/10 text-danger"><AlertTriangle size={20} /></span>
        <h2 id="confirm-title" className="display mt-4 text-2xl">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
        <div className="mt-7 flex justify-end gap-2">
          <button className="btn-outline" onClick={onCancel} disabled={busy}>Болих</button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Түр хүлээнэ үү...' : confirmText}</button>
        </div>
      </div>
    </div>
  )
}
