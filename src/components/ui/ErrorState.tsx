import Button from '@/components/ui/Button'
import { getErrorMessage } from '@/utils/getErrorMessage'

type ErrorStateProps = {
  /** خطای خام (مثلاً query.error). پیام امن از آن استخراج می‌شود. */
  error?: unknown
  /** اگر داده شود، به‌جای پیام استخراج‌شده از error نمایش داده می‌شود. */
  message?: string
  title?: string
  /** معمولاً `() => query.refetch()`. اگر نباشد دکمه نمایش داده نمی‌شود. */
  onRetry?: () => void
  /** وقتی retry در جریان است دکمه غیرفعال می‌شود (مثلاً query.isRefetching). */
  isRetrying?: boolean
  className?: string
}

export function ErrorState({
  error,
  message,
  title = 'Something went wrong',
  onRetry,
  isRetrying = false,
  className,
}: ErrorStateProps) {
  const classes = [
    'flex flex-col items-center justify-center gap-3 px-4 py-8 text-center',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div role="alert" className={classes}>
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold text-content">{title}</h2>
        <p className="text-sm text-content-muted">{message ?? getErrorMessage(error)}</p>
      </div>

      {onRetry && (
        <Button variant="secondary" size="s" onClick={onRetry} disabled={isRetrying}>
          Try again
        </Button>
      )}
    </div>
  )
}

export default ErrorState
