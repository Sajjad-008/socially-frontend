export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-white text-black transition-colors duration-300 dark:bg-black dark:text-white">
      <div className="flex items-center">
        <h1 className="border-r border-black/20 px-5 py-3 text-2xl font-semibold leading-none dark:border-white/20">
          404
        </h1>

        <p className="px-5 text-sm font-normal">This page could not be found.</p>
      </div>
    </main>
  )
}
