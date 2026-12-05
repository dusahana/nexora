import { StarIcon } from './Icons'

/** Displays a 5-star visual indicator paired with the numeric rating value. */
export default function RatingStars({ rating, size = 'sm' }) {
  const filledCount = Math.round(rating)
  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`Rated ${rating} out of 5`}>
      <div className="flex items-center gap-0.5 text-amber-400">
        {Array.from({ length: 5 }, (_, index) => (
          <StarIcon
            key={index}
            className={index < filledCount ? iconSize : `${iconSize} text-slate-200`}
            filled
          />
        ))}
      </div>
      <span className="text-xs font-medium text-slate-600">{rating.toFixed(1)}</span>
    </div>
  )
}
