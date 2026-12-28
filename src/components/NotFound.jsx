import { Link } from 'react-router-dom'
import { ArrowLeft, Terminal } from 'lucide-react'

export function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-6 font-mono text-[#37474F] dark:bg-[#0F111A] dark:text-[#EEFFFF]">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#CFD8DC] bg-white shadow-lg dark:border-[#82AAFF]/20 dark:bg-[#161925]">
        <div className="flex items-center justify-between border-b border-[#CFD8DC] bg-[#F5F7F8] px-4 py-2.5 text-xs dark:border-[#82AAFF]/15 dark:bg-[#0B0F15]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-[#607D8B] dark:text-[#8F93A2]">
              ~/rawinference-cmd — zsh
            </span>
          </div>
          <span className="rounded border border-rose-500/35 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
            exit 404
          </span>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
            <Terminal className="h-4 w-4" />
            <span>$ cd ./requested-route</span>
          </div>

          <div>
            <p className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              404
            </p>
            <h1 className="mt-1 text-sm font-semibold text-rose-600 dark:text-rose-400">
              bash: no such file or directory
            </h1>
          </div>

          <p className="font-sans text-sm leading-relaxed text-[#546E7A] dark:text-[#B0BEC5]">
            The page you are looking for does not exist or may have been moved.
          </p>

          <div className="pt-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-md border border-emerald-600 bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#05070A] dark:hover:bg-emerald-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Portfolio (/)
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFound
