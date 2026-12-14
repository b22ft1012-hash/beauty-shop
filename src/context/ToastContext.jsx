import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'

const ToastContext = createContext(null)

// Богино мэдэгдэл (toast): toast.success('...'), toast.error('...')
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((text, type) => {
    const id = Date.now() + Math.random()
    setToasts((list) => [...list, { id, text, type }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3000)
  }, [])

  const toast = useMemo(() => ({
    success: (text) => show(text, 'success'),
    error: (text) => show(text, 'error'),
  }), [show])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="flex animate-fade-up items-center gap-3 rounded-full bg-ivory px-5 py-3.5 text-sm font-semibold text-white shadow-2xl shadow-black/30">
            {t.type === 'error' ? <XCircle size={18} className="shrink-0 text-[#ff8a7a]" /> : <CheckCircle2 size={18} className="shrink-0 text-[#7ee0a1]" />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
