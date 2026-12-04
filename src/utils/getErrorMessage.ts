import { ApiError } from '@/api/ApiError'

export const DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please try again.'

/**
 * فقط پیام ApiError برای نمایش به کاربر امن است (در ApiError.fromBody پاک‌سازی شده).
 * هر خطای دیگری (TypeError، خطای شبکه‌ی خام، ...) به fallback می‌رسد.
 */
export function getErrorMessage(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  if (error instanceof ApiError && error.message) return error.message
  return fallback
}
