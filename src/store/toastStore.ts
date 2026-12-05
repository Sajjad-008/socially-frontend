import { create } from 'zustand'

export type ToastVariant = 'error' | 'success'

export interface ToastItem {
  id: number
  message: string
  variant: ToastVariant
}

const MAX_VISIBLE = 3
let nextId = 1

interface ToastState {
  toasts: ToastItem[]
  show: (message: string, variant?: ToastVariant) => void
  dismiss: (id: number) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  show: (message, variant = 'error') =>
    set((state) => {
      // یک خطای تکراری (مثلاً چند کلیک پشت‌سرهم روی لایک) نباید toast روی toast بسازد.
      if (state.toasts.some((t) => t.message === message && t.variant === variant)) {
        return state
      }
      return {
        toasts: [...state.toasts, { id: nextId++, message, variant }].slice(-MAX_VISIBLE),
      }
    }),

  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}))

/** خارج از React هم قابل‌استفاده است (queryClient، storeها، ...). */
export const toast = {
  error: (message: string) => useToastStore.getState().show(message, 'error'),
  success: (message: string) => useToastStore.getState().show(message, 'success'),
}
