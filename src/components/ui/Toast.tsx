import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon } from '@/components/icons'
import IconButton from '@/components/ui/IconButton'
import { useToastStore, type ToastItem } from '@/store/toastStore'

const AUTO_DISMISS_MS = 5000

const variantClasses: Record<ToastItem['variant'], string> = {
  error: 'border-l-danger',
  success: 'border-l-brand',
}

function Toast({ toast }: { toast: ToastItem }) {
  const dismiss = useToastStore((state) => state.dismiss)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => dismiss(toast.id), AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [paused, toast.id, dismiss])

  return (
    <div
      role={toast.variant === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto flex w-full max-w-sm animate-dialog-pop items-start gap-3 rounded-lg border border-l-4 border-border bg-card p-4 text-sm text-content shadow-lg motion-reduce:animate-none ${variantClasses[toast.variant]}`}
    >
      <p className="min-w-0 flex-1 break-words">{toast.message}</p>
      <IconButton
        variant="close"
        aria-label="Dismiss notification"
        icon={<CloseIcon />}
        onClick={() => dismiss(toast.id)}
        className="mt-0.5"
      />
    </div>
  )
}

/** یک بار در ریشه‌ی اپ mount می‌شود (App.tsx). */
export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts)

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end">
      {toasts.map((item) => (
        <Toast key={item.id} toast={item} />
      ))}
    </div>,
    document.body,
  )
}

export default ToastViewport
