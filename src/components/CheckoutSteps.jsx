import { Check } from 'lucide-react'

const STEPS = ['Сагс', 'Хүргэлт', 'QPay төлбөр', 'Баталгаажсан']

// Захиалгын алхмуудыг харуулах мөр (step: 0-ээс эхэлнэ)
export default function CheckoutSteps({ step }) {
  return (
    <ol className="scrollbar-none mb-12 flex items-center gap-2 overflow-x-auto text-xs font-bold uppercase tracking-wide text-ivory" aria-label="Захиалгын алхам">
      {STEPS.map((label, i) => (
        <li key={label} className="flex shrink-0 items-center gap-2">
          <span className={`grid size-8 place-items-center rounded-full border-2 text-[11px] font-bold ${i < step ? 'border-ivory bg-ivory text-white' : i === step ? 'border-ivory text-ivory' : 'border-ivory/30 text-ivory/45'}`}>
            {i < step ? <Check size={14} strokeWidth={3} /> : i + 1}
          </span>
          <span className={i <= step ? 'text-ivory' : 'text-ivory/45'} aria-current={i === step ? 'step' : undefined}>{label}</span>
          {i < STEPS.length - 1 && <span className={`mx-2 h-0.5 w-8 rounded md:w-14 ${i < step ? 'bg-ivory' : 'bg-ivory/20'}`} />}
        </li>
      ))}
    </ol>
  )
}
