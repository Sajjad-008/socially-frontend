import { MutationCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/ApiError'
import { toast } from '@/store/toastStore'
import { getErrorMessage } from '@/utils/getErrorMessage'

export const queryClient = new QueryClient({
  // هر mutation که شکست بخورد خودکار toast می‌دهد.
  // meta: { errorMessage: '...' } پیام پیش‌فرض را عوض می‌کند (وقتی خطا ApiError نیست).
  // meta: { skipErrorToast: true } برای mutationهایی که خطا را inline نشان می‌دهند (مثل login).
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.skipErrorToast) return
      const custom = mutation.meta?.errorMessage
      toast.error(getErrorMessage(error, typeof custom === 'string' ? custom : undefined))
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500)
          return false
        return failureCount < 1
      },
    },
    mutations: { retry: false },
  },
})
