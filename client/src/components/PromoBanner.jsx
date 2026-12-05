export default function PromoBanner() {
  return (
    <section
      aria-label="Promotional sale"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-8 sm:px-10 sm:py-10 text-white shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-100">
            Limited Time Offer
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight">
            Mid-Season Sale — Up to 40% Off
          </h2>
          <p className="mt-2 text-sm sm:text-base text-indigo-100 max-w-xl">
            Save across best-selling audio, home accents, and active gear while
            supplies last.
          </p>
        </div>

        <a
          href="#trending"
          className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition shrink-0"
        >
          View Sale Picks
        </a>
      </div>
    </section>
  )
}
