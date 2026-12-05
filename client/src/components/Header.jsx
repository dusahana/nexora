import { NAV_CATEGORIES } from '../data/homeData'
import { CartIcon, SearchIcon } from './Icons'

export default function Header({
  onNavigateHome,
  cartCount = 0,
  onOpenCart,
  user,
  onOpenAuth,
  onLogout,
  onOpenOrders,
}) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-3 sm:gap-4">
          <a
            href="#top"
            onClick={onNavigateHome}
            className="text-2xl font-bold tracking-tight text-slate-900 shrink-0"
          >
            Nexora
          </a>

          <div className="flex-1 max-w-xl mx-auto">
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                <SearchIcon className="w-4 h-4" />
              </span>
              <input
                id="site-search"
                type="search"
                placeholder="Search electronics, fashion, home essentials..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={onOpenOrders}
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                >
                  My Orders
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="hidden sm:inline-flex rounded-full bg-slate-900 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
                >
                  Sign up
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative inline-flex items-center justify-center rounded-full p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition shrink-0 cursor-pointer"
            >
              <CartIcon className="w-6 h-6" />
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      <nav
        aria-label="Product categories"
        className="border-t border-slate-100 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center gap-6 overflow-x-auto py-2.5 text-sm font-medium text-slate-600 whitespace-nowrap">
            {NAV_CATEGORIES.map((category, index) => (
              <li key={category}>
                <a
                  href={`#${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  onClick={onNavigateHome}
                  className={
                    index === 0
                      ? 'text-indigo-600 font-semibold'
                      : 'hover:text-slate-900 transition-colors'
                  }
                >
                  {category}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  )
}
