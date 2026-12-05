import { FEATURED_CATEGORIES } from '../data/homeData'
import { CategoryIcon } from './Icons'

export default function CategoryRow() {
  return (
    <section
      aria-label="Featured categories"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
    >
      <div className="flex items-center justify-center sm:justify-between gap-6 sm:gap-8 flex-wrap max-w-4xl mx-auto">
        {FEATURED_CATEGORIES.map((category) => (
          <a
            key={category.id}
            href={`#${category.id}`}
            className="group flex flex-col items-center gap-2.5 text-center"
          >
            <span
              className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full ${category.accent} ring-1 ring-slate-900/5 group-hover:scale-105 group-hover:shadow-md transition`}
            >
              <CategoryIcon id={category.id} className="w-7 h-7 sm:w-8 sm:h-8" />
            </span>
            <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
              {category.name}
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
