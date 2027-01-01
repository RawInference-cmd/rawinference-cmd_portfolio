import { useState } from 'react'
import { Check, Copy, ExternalLink, Send } from 'lucide-react'
import { safeUrl } from '../../lib/url'
import { TerminalSection } from './TerminalSection'

const EMAIL_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || ''

export function ContactBlock({ profile, socialLinks, order }) {
  const [form, setForm] = useState({ from_name: '', reply_to: '', subject: '', body: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [year] = useState(() => new Date().getFullYear())

  const setField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setStatus('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.from_name.trim()) nextErrors.from_name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.reply_to.trim())) nextErrors.reply_to = 'Enter a valid email.'
    if (!form.subject.trim()) nextErrors.subject = 'Add a subject.'
    if (form.body.trim().length < 10) nextErrors.body = 'Message must be at least 10 characters.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    setBusy(true)
    try {
      const endpoint = safeUrl(EMAIL_ENDPOINT)
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            from_name: form.from_name.trim(),
            reply_to: form.reply_to.trim(),
            subject: form.subject.trim(),
            message: form.body.trim(),
            to: profile.handle,
          }),
        })
        if (!response.ok) throw new Error(`Message delivery failed (${response.status}).`)
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 400))
      }
      setForm({ from_name: '', reply_to: '', subject: '', body: '' })
      setStatus('Message queued. Thanks for reaching out!')
    } catch (error) {
      setStatus(error.message || 'Delivery failed. Please use the direct email link.')
    } finally {
      setBusy(false)
    }
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setStatus('Could not copy email. Use the email link instead.')
    }
  }

  const mailto = profile.email ? safeUrl(`mailto:${profile.email}`, { allowMailto: true }) : null

  return (
    <div style={{ order }}>
      <TerminalSection id="contact" icon="mail" command={`send-mail --to ${profile.handle}`} meta={EMAIL_ENDPOINT ? 'live relay' : 'interactive mode'}>
        <div className="grid gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:p-6">
          <div className="rounded border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-[#05070A]/75">
            <h3 className="mb-3 text-xs font-semibold text-sky-700">mail.config</h3>
            <dl className="space-y-3 text-xs">
              <div><dt className="text-[10px] text-slate-500">recipient</dt><dd>{profile.name} ({profile.handle})</dd></div>
              <div>
                <dt className="text-[10px] text-slate-500">email</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-2">
                  {mailto && <a href={mailto} className="break-all text-emerald-700 hover:underline">{profile.email}</a>}
                  <button type="button" onClick={copyEmail} aria-label="Copy email address" className="inline-flex items-center gap-1 text-[10px]">
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? 'copied' : 'copy'}
                  </button>
                </dd>
              </div>
              <div><dt className="text-[10px] text-slate-500">location</dt><dd>{profile.location}</dd></div>
              <div><dt className="text-[10px] text-slate-500">availability</dt><dd className="text-emerald-700">{profile.availability}</dd></div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-white/10">
              {socialLinks.map((social) => {
                const href = safeUrl(social.url, { allowMailto: true })
                if (!href) return null
                const external = href.startsWith('http')
                return <a key={social.id} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] dark:border-white/15">{social.label} {external && <ExternalLink className="h-3 w-3" />}</a>
              })}
            </div>
          </div>
          <form onSubmit={submit} noValidate className="space-y-3.5">
            {[
              ['from_name', 'Your name', 'text'],
              ['reply_to', 'Your email', 'email'],
              ['subject', 'Subject', 'text'],
            ].map(([name, label, type]) => (
              <label key={name} className="block space-y-1 text-[11px]">
                {label}
                <input name={name} type={type} value={form[name]} onChange={setField} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#05070A]" />
                {errors[name] && <span className="text-rose-600">{errors[name]}</span>}
              </label>
            ))}
            <label className="block space-y-1 text-[11px]">
              Message
              <textarea name="body" rows={4} value={form.body} onChange={setField} className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#05070A]" />
              {errors.body && <span className="text-rose-600">{errors.body}</span>}
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
                <Send className="h-3.5 w-3.5" /> {busy ? 'sending...' : 'dispatch --send'}
              </button>
              {status && <p role="status" className="text-xs">{status}</p>}
            </div>
          </form>
        </div>
        <footer className="border-t border-slate-200 px-4 py-3 text-[10px] text-slate-500 dark:border-white/10">
          © {year} {profile.name || profile.handle} — built with React and Tailwind
        </footer>
      </TerminalSection>
    </div>
  )
}

export default ContactBlock
