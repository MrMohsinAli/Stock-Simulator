import { CheckCircle, XCircle } from 'lucide-react'
import { useStore } from '../store/StoreContext'

export default function ToastContainer() {
  const { toasts } = useStore()

  if (!toasts.length) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium shadow-2xl pointer-events-auto animate-in fade-in slide-in-from-bottom-2 duration-300 ${
            toast.type === 'success'
              ? 'bg-[#18181b] border-[#10b981]/30 text-[#f4f4f5] shadow-emerald-500/5'
              : toast.type === 'error'
              ? 'bg-[#18181b] border-[#f43f5e]/30 text-[#f4f4f5] shadow-rose-500/5'
              : 'bg-[#18181b] border-[#27272a] text-[#f4f4f5]'
          }`}
        >
          {toast.type === 'success' && (
            <CheckCircle className="w-4 h-4 text-[#10b981] flex-shrink-0" />
          )}
          {toast.type === 'error' && (
            <XCircle className="w-4 h-4 text-[#f43f5e] flex-shrink-0" />
          )}
          {toast.message}
        </div>
      ))}
    </div>
  )
}
