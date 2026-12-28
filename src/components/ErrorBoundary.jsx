import { Component } from 'react'
import { AlertTriangle, Home, RotateCcw } from 'lucide-react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'An unexpected error occurred.',
    }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught error:', error, info)
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleHome = () => {
    window.location.assign('/')
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-6 font-mono text-[#37474F] dark:bg-[#0F111A] dark:text-[#EEFFFF]">
        <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#CFD8DC] bg-white shadow-lg dark:border-[#82AAFF]/20 dark:bg-[#161925]">
          <div className="flex items-center gap-2 border-b border-[#CFD8DC] bg-[#F5F7F8] px-4 py-2.5 text-xs dark:border-[#82AAFF]/15 dark:bg-[#0B0F15]">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-[#607D8B] dark:text-[#8F93A2]">
              runtime://error-boundary
            </span>
          </div>

          <div className="space-y-4 p-6">
            <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h1 className="text-base font-bold">Something went wrong</h1>
            </div>

            <p className="font-sans text-sm leading-relaxed text-[#546E7A] dark:text-[#B0BEC5]">
              The application encountered an unexpected runtime error. You can reload the page or return to the portfolio home screen.
            </p>

            {this.state.errorMessage && (
              <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs break-words text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {this.state.errorMessage}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-emerald-600 bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#05070A] dark:hover:bg-emerald-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleHome}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CFD8DC] bg-white px-3.5 py-2 text-xs font-medium text-[#37474F] transition hover:border-emerald-500/50 hover:text-emerald-700 dark:border-[#82AAFF]/25 dark:bg-white/[0.03] dark:text-[#EEFFFF] dark:hover:border-emerald-400/50 dark:hover:text-emerald-400"
              >
                <Home className="h-3.5 w-3.5" />
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
