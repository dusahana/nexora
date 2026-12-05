/** Reusable +/- quantity stepper used on product detail and cart items. */
export default function QuantitySelector({
  quantity,
  onDecrement,
  onIncrement,
  size = 'md',
}) {
  const btnPadding = size === 'sm' ? 'px-2.5 py-1 text-sm' : 'px-3.5 py-2 text-base'
  const countWidth = size === 'sm' ? 'min-w-8 text-xs' : 'min-w-10 text-sm'

  return (
    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={onDecrement}
        disabled={quantity <= 1}
        aria-label="Decrease quantity"
        className={`${btnPadding} font-medium text-slate-700 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer`}
      >
        -
      </button>
      <span
        aria-live="polite"
        className={`${countWidth} text-center font-semibold text-slate-900`}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className={`${btnPadding} font-medium text-slate-700 hover:text-slate-900 cursor-pointer`}
      >
        +
      </button>
    </div>
  )
}
