import { useState } from 'react'
import { AlertCircle, ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { authApi } from '../lib/api'

export function LoginView({ configured = true, onSuccess }) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await authApi.login(username.trim(), password)
      onSuccess(result.user)
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4 py-12 font-mono text-[#37474F] dark:bg-[#0F111A] dark:text-[#EEFFFF]">
      <div className="w-full max-w-md rounded-xl border border-[#CFD8DC] bg-white p-6 shadow-sm sm:p-8 dark:border-[#82AAFF]/20 dark:bg-[#161925]">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#80CBC4]/60 bg-[#E0F2F1] text-[#00897B] dark:border-[#80CBC4]/30 dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-[#37474F] dark:text-white">
                rawinference-cmd /admin
              </h1>
              <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                Protected Portfolio Studio
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded border border-[#CFD8DC] px-2.5 py-1 text-[11px] text-[#607D8B] transition hover:border-[#009688] hover:text-[#009688] dark:border-white/10 dark:text-[#8F93A2] dark:hover:text-[#80CBC4]"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Site</span>
          </Link>
        </div>

        {!configured && (
          <div className="mb-5 rounded-lg border border-[#FFCC80] bg-[#FFF3E0] p-3 text-xs text-[#E65100] dark:border-[#FFCB6B]/30 dark:bg-[#FFCB6B]/10 dark:text-[#FFCB6B]">
            <p className="font-semibold">[WARN] Admin sign-in not configured yet</p>
            <p className="mt-1 font-sans text-[11px] leading-relaxed opacity-90">
              Set <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD</code> (or{' '}
              <code>ADMIN_PASSWORD_HASH</code>), and <code>SESSION_SECRET</code> in your local{' '}
              <code>.env</code> (for <code>npm run server</code>) or as Cloudflare Worker secrets
              (for live <code>/admin</code>).
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-user"
              className="mb-1.5 block text-[11px] font-semibold text-[#1E88E5] dark:text-[#82AAFF]"
            >
              username:
            </label>
            <input
              id="admin-user"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2.5 text-xs text-[#37474F] focus:border-[#009688] focus:outline-none focus:ring-2 focus:ring-[#009688]/20 dark:border-white/15 dark:bg-[#0F111A] dark:text-[#EEFFFF]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="admin-pass"
              className="mb-1.5 block text-[11px] font-semibold text-[#1E88E5] dark:text-[#82AAFF]"
            >
              password:
            </label>
            <input
              id="admin-pass"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#CFD8DC] bg-[#FAFAFA] px-3 py-2.5 text-xs text-[#37474F] focus:border-[#009688] focus:outline-none focus:ring-2 focus:ring-[#009688]/20 dark:border-white/15 dark:bg-[#0F111A] dark:text-[#EEFFFF]"
              required
            />
          </div>

          {error && (
            <p className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#009688] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#00796B] disabled:cursor-not-allowed disabled:opacity-65 dark:bg-[#80CBC4] dark:text-[#0F111A] dark:hover:bg-[#A7FFEB]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Sign In to Admin Studio</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginView
