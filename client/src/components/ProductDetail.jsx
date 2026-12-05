import { useEffect, useState } from 'react'
import { fetchProductById } from '../lib/api'
import { ArrowLeftIcon } from './Icons'
import QuantitySelector from './QuantitySelector'
import RatingStars from './RatingStars'

export default function ProductDetail({ productId, onBack, onAddToCart }) {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    fetchProductById(productId)
      .then((data) => {
        if (!active) return
        setProduct(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load product details.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [productId, reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadKey((prev) => prev + 1)
  }

  const decrement = () => setQuantity((prev) => Math.max(1, prev - 1))
  const increment = () => setQuantity((prev) => prev + 1)

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to products
      </button>

      {loading ? (
        <div
          aria-label="Loading product details"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm animate-pulse"
        >
          <div className="aspect-[4/3] w-full rounded-2xl bg-slate-200" />
          <div className="flex flex-col justify-center space-y-4">
            <div className="h-6 w-24 rounded-full bg-slate-200" />
            <div className="h-10 w-3/4 rounded bg-slate-200" />
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="h-8 w-28 rounded bg-slate-200" />
            <div className="h-20 w-full rounded bg-slate-200" />
            <div className="h-12 w-full rounded-xl bg-slate-200" />
          </div>
        </div>
      ) : error || !product ? (
        <div
          role="alert"
          className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-10 text-center"
        >
          <p className="text-sm font-semibold text-rose-800">
            {error || 'Product not found.'}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-full border border-slate-300 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Back to products
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              {product.category}
            </span>

            <h1 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.rating} size="md" />
              <span className="text-xs text-slate-400">|</span>
              <span className="text-xs font-medium text-emerald-600">
                In stock
              </span>
              {product.seller?.name && (
                <>
                  <span className="text-xs text-slate-400">|</span>
                  <span className="text-xs text-slate-500">
                    Sold by {product.seller.name}
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              ${product.price.toFixed(2)}
            </p>

            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.description}
            </p>

            <div className="mt-7 flex items-center gap-4">
              <span className="text-sm font-medium text-slate-700">
                Quantity
              </span>
              <QuantitySelector
                quantity={quantity}
                onDecrement={decrement}
                onIncrement={increment}
              />
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onAddToCart(product, quantity)}
                className="flex-1 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
              >
                Add to cart
              </button>
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Back to products
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
