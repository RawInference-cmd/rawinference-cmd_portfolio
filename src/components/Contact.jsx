import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  X,
} from 'lucide-react'
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import { profile, socialLinks } from '../data/portfolioData'

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  mail: Mail,
}

/**
 * Drop-in submission seam for EmailJS or Formspree.
 * Replace the simulated Promise below with your provider call when deploying.
 */
async function submitContactMessage(payload) {
  // Example Formspree integration:
  // const res = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload),
  // })
  // if (!res.ok) throw new Error('Submission failed')
  await new Promise((resolve) => setTimeout(resolve, 900))
  return { ok: true, payload }
}

function validateForm(values) {
  const errors = {}
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).'
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = 'Please add a short subject line.'
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please share a bit more detail (at least 10 characters).'
  }
  return errors
}

export function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)
    setToast(null)

    try {
      await submitContactMessage(formData)
      setFormData(INITIAL_FORM)
      setToast({
        type: 'success',
        message:
          'Message received! Thank you for reaching out — I will get back to you soon.',
      })
    } catch {
      setToast({
        type: 'error',
        message:
          'Something went wrong sending your message. Please try emailing directly.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputBaseClass =
    'w-full rounded-xl border bg-slate-50/80 px-4 py-3 font-sans text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#06B6D4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/20 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900'

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center" data-aos="fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/30 bg-white/75 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#06B6D4] backdrop-blur-md dark:border-[#06B6D4]/25 dark:bg-slate-900/70">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Get In Touch</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Let&apos;s Build Something{' '}
            <span className="text-gradient-accent">Remarkable</span>
          </h2>
          <p className="mt-4 font-sans text-base text-slate-600 dark:text-slate-400">
            Open to full-stack product engineering, AI agentic automation workflows, and cloud architecture collaborations.
          </p>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Direct Info Cards */}
          <div
            data-aos="fade-up"
            data-aos-delay="50"
            className="space-y-4 lg:col-span-5"
          >
            {/* Email Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition-colors hover:border-[#06B6D4]/45 dark:border-slate-800/90 dark:bg-[#0F172A]/80">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#06B6D4]/12 text-[#06B6D4] ring-1 ring-[#06B6D4]/25">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Email
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="mt-1 block truncate font-sans text-sm font-medium text-slate-900 transition-colors hover:text-[#06B6D4] dark:text-white dark:hover:text-[#22D3EE]"
                      title={profile.email}
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  title="Copy email address"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-[#06B6D4] hover:text-[#06B6D4] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Location Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition-colors hover:border-[#3B82F6]/45 dark:border-slate-800/90 dark:bg-[#0F172A]/80">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/12 text-[#3B82F6] ring-1 ring-[#3B82F6]/25">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 font-sans text-sm font-medium text-slate-900 dark:text-white">
                    {profile.location}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-slate-500 dark:text-slate-400">
                    Available for remote &amp; global collaboration
                  </p>
                </div>
              </div>
            </div>

            {/* Availability Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition-colors hover:border-[#8B5CF6]/45 dark:border-slate-800/90 dark:bg-[#0F172A]/80">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/12 text-[#8B5CF6] ring-1 ring-[#8B5CF6]/25">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Availability
                  </p>
                  <p className="mt-1 font-sans text-sm font-medium text-slate-900 dark:text-white">
                    {profile.availability}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-slate-500 dark:text-slate-400">
                    Typical response within 24 hours
                  </p>
                </div>
              </div>
            </div>

            {/* Social Row Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#0F172A]/80">
              <p className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Find Me Online
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {socialLinks.map((social) => {
                  const Icon = SOCIAL_ICON_MAP[social.iconKey] || FaGithub
                  const isExternal = social.url.startsWith('http')
                  return (
                    <a
                      key={social.id}
                      href={social.url}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 font-sans text-xs font-semibold text-slate-700 transition-colors hover:border-[#06B6D4]/55 hover:text-[#06B6D4] dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-[#22D3EE]"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{social.label}</span>
                    </a>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div
            data-aos="fade-up"
            data-aos-delay="120"
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl sm:p-8 dark:border-slate-800/90 dark:bg-[#0F172A]/80 dark:shadow-black/30"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block font-sans text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className={`${inputBaseClass} ${
                      errors.name
                        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700/90'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 font-sans text-xs text-rose-500">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block font-sans text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={`${inputBaseClass} ${
                      errors.email
                        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700/90'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 font-sans text-xs text-rose-500">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block font-sans text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Project inquiry, collaboration, or opportunity"
                  className={`${inputBaseClass} ${
                    errors.subject
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-700/90'
                  }`}
                />
                {errors.subject && (
                  <p className="mt-1.5 font-sans text-xs text-rose-500">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-sans text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project, timeline, or goals..."
                  className={`${inputBaseClass} resize-y ${
                    errors.message
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-700/90'
                  }`}
                />
                {errors.message && (
                  <p className="mt-1.5 font-sans text-xs text-rose-500">
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Inline Toast Confirmation */}
              <AnimatePresence>
                {toast && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    role="status"
                    aria-live="polite"
                    className={`mt-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                      toast.type === 'success'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span className="font-sans">{toast.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setToast(null)}
                      aria-label="Dismiss notification"
                      className="cursor-pointer opacity-75 transition-opacity hover:opacity-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6">
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={isSubmitting ? undefined : { y: -2 }}
                  whileTap={isSubmitting ? undefined : { scale: 0.98 }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-6 py-3.5 font-sans text-sm font-semibold text-white shadow-lg shadow-[#3B82F6]/25 transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </motion.button>
                <p className="mt-3 text-center font-sans text-xs text-slate-500 dark:text-slate-400">
                  Client-side demo handler ready for drop-in EmailJS or Formspree integration.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
