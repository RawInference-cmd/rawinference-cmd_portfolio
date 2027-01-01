import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Languages,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Palette,
  RefreshCw,
  Settings,
  Upload,
  User,
  Wrench,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminApi, apiRequest, authApi } from '../lib/api'
import { LoginView } from './LoginView'
import { ProfileEditor } from './pages/ProfileEditor'
import { ResourceEditor } from './components/ResourceEditor'
import { CMS_RESOURCES } from './pages/cmsConfig'

const AppearanceStudio = lazy(() => import('./pages/AppearanceStudio.jsx'))
const SyncHub = lazy(() => import('./pages/SyncHub.jsx'))
const AuditLogs = lazy(() => import('./pages/AuditLogs.jsx'))

function PanelFallback() {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925]">
      <Loader2 className="h-4 w-4 animate-spin text-[#009688]" />
      Loading admin panel...
    </div>
  )
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: User },
  { id: 'stats', label: 'Stats & KPIs', icon: BarChart3 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'skillCategories', label: 'Skill Categories', icon: Layers },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certificates', label: 'Certs & Badges', icon: Award },
  { id: 'notes', label: 'Notes / Blog', icon: BookOpen },
  { id: 'languages', label: 'Languages', icon: Languages },
  { id: 'appearance', label: 'Appearance Studio', icon: Palette },
  { id: 'sync', label: 'Auto-Sync Hub', icon: RefreshCw },
  { id: 'audit-logs', label: 'Audit Logs', icon: ClipboardList },
  { id: 'settings', label: 'Contact & SEO', icon: Settings },
]

export function AdminApp() {
  const [loading, setLoading] = useState(true)
  const [configured, setConfigured] = useState(true)
  const [user, setUser] = useState(null)
  const [counts, setCounts] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [exporting, setExporting] = useState(false)
  const [exportStatus, setExportStatus] = useState(null)
  const [logoutError, setLogoutError] = useState('')
  const [skillCategories, setSkillCategories] = useState([])
  const [skillCategoriesError, setSkillCategoriesError] = useState('')

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminApi.overview()
      setCounts(data.counts)
    } catch {
      setCounts(null)
    }
  }, [])

  const loadSkillCategories = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/skill-categories')
      setSkillCategories(data.items || [])
      setSkillCategoriesError('')
    } catch (err) {
      setSkillCategoriesError(err.message || 'Could not load skill categories.')
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function checkSession() {
      try {
        const res = await authApi.me()
        if (cancelled) return
        setConfigured(res.configured !== false)
        if (res.authenticated && res.user) {
          setUser(res.user)
          await loadOverview()
        }
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    checkSession()
    return () => {
      cancelled = true
    }
  }, [loadOverview])

  const handleResourceChanged = useCallback(async () => {
    await loadOverview()
    if (activeTab === 'skillCategories') await loadSkillCategories()
  }, [activeTab, loadOverview, loadSkillCategories])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'skills' || tab === 'skillCategories') loadSkillCategories()
  }

  const handleLoginSuccess = async (loggedInUser) => {
    setUser(loggedInUser)
    await loadOverview()
  }

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await authApi.logout()
      setUser(null)
      setCounts(null)
    } catch (err) {
      setLogoutError(err.message || 'Could not sign out. Please try again.')
    }
  }

  const handleExportSnapshot = async () => {
    setExporting(true)
    setExportStatus(null)
    try {
      const res = await apiRequest('/api/admin/export-snapshot', { method: 'POST' })
      const mediaCount = res?.mediaCount ?? 0
      setExportStatus({
        type: 'success',
        text:
          res?.message ||
          `Exported public/portfolio-live.json (${mediaCount} media file${mediaCount === 1 ? '' : 's'}). Run git add, commit & push to update https://portfolio.rawinference-cmd.cv!`,
      })
    } catch (err) {
      setExportStatus({
        type: 'error',
        text: err.data?.error || err.message || 'Could not export live snapshot.',
      })
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] font-mono text-xs text-[#607D8B] dark:bg-[#0F111A] dark:text-[#8F93A2]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#009688]" />
        Loading Admin Studio...
      </div>
    )
  }

  if (!user) {
    return <LoginView configured={configured} onSuccess={handleLoginSuccess} />
  }

  const statCards = [
    { label: 'Projects', value: counts?.projects ?? '—', tab: 'projects', color: 'text-[#00897B] dark:text-[#80CBC4]' },
    { label: 'Certificates', value: counts?.certificates ?? '—', tab: 'certificates', color: 'text-[#2E7D32] dark:text-[#C3E88D]' },
    { label: 'Skills', value: counts?.skills ?? '—', tab: 'skills', color: 'text-[#E65100] dark:text-[#FFCB6B]' },
    { label: 'Experience', value: counts?.experience ?? '—', tab: 'experience', color: 'text-[#8E24AA] dark:text-[#C792EA]' },
    { label: 'Notes', value: counts?.notes ?? '—', tab: 'notes', color: 'text-[#1E88E5] dark:text-[#82AAFF]' },
    { label: 'Pending Suggestions', value: counts?.pendingSuggestions ?? 0, tab: 'sync', color: 'text-[#D84315] dark:text-[#F78C6C]' },
  ]

  const quickActions = [
    {
      title: 'Add Project',
      description: 'Publish a new build with cover image and screenshots.',
      icon: FolderGit2,
      tab: 'projects',
    },
    {
      title: 'Upload Avatar / Resume',
      description: 'Update your profile photo or latest PDF resume.',
      icon: Upload,
      tab: 'profile',
    },
    {
      title: 'Add Certificate',
      description: 'Showcase a new credential or verified badge.',
      icon: Award,
      tab: 'certificates',
    },
    {
      title: 'Customize Theme',
      description: 'Adjust colors, fonts, layout, and section order.',
      icon: Palette,
      tab: 'appearance',
    },
    {
      title: 'Sync Badges',
      description: 'Pull in new credentials from connected platforms.',
      icon: RefreshCw,
      tab: 'sync',
    },
    {
      title: 'Open Live Site',
      description: 'Preview how your portfolio looks to visitors.',
      icon: ExternalLink,
      to: '/',
    },
  ]

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-mono text-[#37474F] dark:bg-[#0F111A] dark:text-[#EEFFFF]">
      <div className="flex min-h-screen flex-col md:flex-row">
        {/* Sidebar */}
        <aside className="w-full border-b border-[#CFD8DC] bg-white md:w-64 md:shrink-0 md:border-r md:border-b-0 dark:border-[#82AAFF]/15 dark:bg-[#161925]">
          <div className="flex items-center justify-between border-b border-[#CFD8DC] px-4 py-4 dark:border-[#82AAFF]/15">
            <div>
              <p className="text-xs font-bold text-[#00897B] dark:text-[#80CBC4]">
                &gt;_ rawinference-cmd
              </p>
              <p className="text-[10px] text-[#607D8B] dark:text-[#8F93A2]">
                Admin Studio · @{user.username}
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1 p-3 md:flex-col">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTabChange(id)}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                    isActive
                      ? 'bg-[#E0F2F1] font-semibold text-[#00695C] dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]'
                      : 'text-[#607D8B] hover:bg-slate-100 hover:text-[#37474F] dark:text-[#8F93A2] dark:hover:bg-white/[0.04] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 border-t border-[#CFD8DC] p-3 dark:border-[#82AAFF]/15">
            <Link
              to="/"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#CFD8DC] px-3 py-2 text-[11px] text-[#607D8B] transition hover:border-[#009688] hover:text-[#009688] dark:border-white/10 dark:text-[#8F93A2] dark:hover:text-[#80CBC4]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
          {logoutError && (
            <p role="alert" className="px-3 pb-3 text-[11px] text-rose-600 dark:text-rose-400">
              {logoutError}
            </p>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-5 sm:p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CFD8DC] pb-4 dark:border-[#82AAFF]/15">
              <div>
                <h1 className="text-lg font-bold text-[#37474F] dark:text-white">
                  {activeTab === 'overview'
                    ? 'Dashboard Overview'
                    : NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                </h1>
                <p className="mt-0.5 text-xs text-[#607D8B] dark:text-[#8F93A2]">
                  Manage your portfolio content, media, and theme in one place.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportSnapshot}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#009688] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#00796B] disabled:opacity-60 dark:bg-[#80CBC4] dark:text-[#0F111A]"
                >
                  {exporting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>{exporting ? 'Exporting...' : 'Export Live Snapshot'}</span>
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A5D6A7] bg-[#E8F5E9] px-3 py-1 text-[11px] font-semibold text-[#2E7D32] dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/15 dark:text-[#C3E88D]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Saved &amp; Ready</span>
                </span>
              </div>
            </header>

            {exportStatus && (
              <div
                className={`flex items-start justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                  exportStatus.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
                    : 'border-[#A5D6A7] bg-[#E8F5E9] text-[#2E7D32] dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/10 dark:text-[#C3E88D]'
                }`}
              >
                <span>{exportStatus.text}</span>
                <button
                  type="button"
                  onClick={() => setExportStatus(null)}
                  aria-label="Dismiss export message"
                  className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {activeTab === 'overview' ? (
              <div className="space-y-6">
                <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {statCards.map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => handleTabChange(card.tab)}
                      className="cursor-pointer rounded-xl border border-[#CFD8DC] bg-white p-5 text-left shadow-xs transition hover:border-[#009688]/60 dark:border-[#82AAFF]/15 dark:bg-[#161925] dark:hover:border-[#80CBC4]/40"
                    >
                      <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                        {card.label}
                      </p>
                      <p className={`mt-2 text-3xl font-bold ${card.color}`}>
                        {card.value}
                      </p>
                    </button>
                  ))}
                </section>

                <section className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
                    Quick Actions
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {quickActions.map((action) => {
                      const Icon = action.icon
                      const cardClass =
                        'group flex cursor-pointer flex-col justify-between rounded-xl border border-[#CFD8DC] bg-white p-4 text-left transition hover:border-[#009688] hover:shadow-xs dark:border-[#82AAFF]/15 dark:bg-[#161925] dark:hover:border-[#80CBC4]/50'
                      const content = (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E0F2F1] text-[#00897B] dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]">
                              <Icon className="h-4 w-4" />
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#90A4AE] transition group-hover:translate-x-0.5 group-hover:text-[#009688] dark:group-hover:text-[#80CBC4]" />
                          </div>
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-[#37474F] dark:text-white">
                              {action.title}
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-[#607D8B] dark:text-[#8F93A2]">
                              {action.description}
                            </p>
                          </div>
                        </>
                      )

                      return action.to ? (
                        <Link key={action.title} to={action.to} className={cardClass}>
                          {content}
                        </Link>
                      ) : (
                        <button
                          key={action.title}
                          type="button"
                          onClick={() => handleTabChange(action.tab)}
                          className={cardClass}
                        >
                          {content}
                        </button>
                      )
                    })}
                  </div>
                </section>
              </div>
            ) : activeTab === 'appearance' ? (
              <Suspense fallback={<PanelFallback />}>
                <AppearanceStudio />
              </Suspense>
            ) : activeTab === 'sync' ? (
              <Suspense fallback={<PanelFallback />}>
                <SyncHub onChanged={loadOverview} />
              </Suspense>
            ) : activeTab === 'audit-logs' ? (
              <Suspense fallback={<PanelFallback />}>
                <AuditLogs />
              </Suspense>
            ) : activeTab === 'profile' ? (
              <ProfileEditor mode="profile" onChanged={loadOverview} />
            ) : activeTab === 'settings' ? (
              <div className="space-y-6">
                <ProfileEditor mode="seo" onChanged={loadOverview} />
                <div>
                  <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#607D8B] dark:text-[#8F93A2]">
                    Social Links
                  </h2>
                  <ResourceEditor {...CMS_RESOURCES.socials} onChanged={loadOverview} />
                </div>
              </div>
            ) : CMS_RESOURCES[activeTab] ? (
              <>
                {activeTab === 'skills' && skillCategoriesError && (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {skillCategoriesError}
                  </p>
                )}
                <ResourceEditor
                  key={activeTab}
                  {...CMS_RESOURCES[activeTab]}
                  skillCategories={activeTab === 'skills' ? skillCategories : undefined}
                  onChanged={handleResourceChanged}
                />
              </>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminApp
