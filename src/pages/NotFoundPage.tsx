import { useNavigate } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <AppLayout>
      <section className="flex min-h-[60vh] items-center py-12">
        <div className="w-full max-w-xl space-y-6 sm:ml-4 lg:ml-8">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-content-muted">
            Socially / Error 404
          </p>
          <div className="space-y-3">
            <h1 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-content sm:text-4xl">
              This page doesn&apos;t exist.
            </h1>
            <p className="max-w-lg text-sm leading-6 text-content-muted sm:text-base sm:leading-7">
              The page you&apos;re looking for doesn&apos;t seem to exist. Maybe it&apos;s time to head
              back to the feed.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate('/')}>Back to feed</Button>
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Go back
            </Button>
          </div>
        </div>
      </section>
    </AppLayout>
  )
}
