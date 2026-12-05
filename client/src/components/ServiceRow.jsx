import { SERVICE_HIGHLIGHTS } from '../data/homeData'
import { ServiceIcon } from './Icons'

export default function ServiceRow() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICE_HIGHLIGHTS.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3.5 rounded-xl bg-slate-50 p-4 border border-slate-100"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <ServiceIcon id={item.id} className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
