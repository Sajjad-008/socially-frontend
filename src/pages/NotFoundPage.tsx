export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-bg text-content transition-colors duration-300">
      <div className="flex items-center">
        <h1 className="border-r border-border px-5 py-3 text-2xl font-semibold leading-none">
          404
        </h1>

        <p className="px-5 text-sm font-normal text-content">
          This page could not be found.
        </p>
      </div>
    </main>
  )
}
