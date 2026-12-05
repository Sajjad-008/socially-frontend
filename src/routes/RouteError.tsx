import ErrorState from '@/components/ui/ErrorState'

interface RouteErrorProps {
  error?: unknown
  onRetry: () => void
  isRetrying?: boolean
}

export default function RouteError({ error, onRetry, isRetrying }: RouteErrorProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <ErrorState
        title="Couldn't reach the server"
        error={error}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    </div>
  )
}
