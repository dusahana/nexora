import { useEffect, useState } from 'react'
import { fetchProducts } from '../lib/api'
import RatingStars from './RatingStars'

export default function TrendingProducts({ onSelectProduct, onAddToCart }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    fetchProducts()
      .then((data) => {
        if (!active) return
        setProducts(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load products right now.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadKey((prev) => prev + 1)
  }

  return (
    <section
      id="trending"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Trending for you
        </h2>
        {!loading && !error && (
          <span className="text-sm text-slate-500">
            {products.length} curated picks
          </span>
        )}
      </div>

      {loading ? (
        <div
          aria-label="Loading products"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] w-full bg-slate-200" />
              <div className="p-4 space-y-3">
                <div className="h-3 w-20 rounded bg-slate-200" />
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-6 w-24 rounded bg-slate-200" />
                <div className="h-10 w-full rounded-xl bg-slate-200 mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center"
        >
          <p className="text-sm font-semibold text-rose-800">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product.id)}
                className="flex flex-1 flex-col text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex flex-1 flex-col p-4 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      {product.category}
                    </span>
                    <RatingStars rating={product.rating} />
                  </div>

                  <h3 className="mt-1.5 text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {product.name}
                  </h3>

                  <p className="mt-auto pt-2 text-lg font-bold text-slate-900">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
              </button>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => onAddToCart(product, 1)}
                  className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-600 transition-colors cursor-pointer"
                >
                  Add to cart
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
