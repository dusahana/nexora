export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide uppercase text-indigo-200 ring-1 ring-white/15">
            New Season Collection
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Everyday essentials, thoughtfully curated.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
            Discover modern tech, timeless apparel, and refined pieces for your
            home—crafted for quality and designed to fit seamlessly into daily
            life.
          </p>
          <div className="mt-8">
            <a
              href="#trending"
              className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-indigo-50 transition"
            >
              Shop Now
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
