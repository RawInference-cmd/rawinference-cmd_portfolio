import { useCallback, useEffect, useState } from 'react'
import {
  Award,
  BookOpen,
  Briefcase,
  Database,
  ExternalLink,
  FolderGit2,
  LayoutDashboard,
  Loader2,
  LogOut,
  Palette,
  RefreshCw,
  Settings,
  User,
  Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminApi, authApi } from '../lib/api'
import { LoginView } from './LoginView'
import { AppearanceStudio } from './pages/AppearanceStudio'
import { ProfileEditor } from './pages/ProfileEditor'
import { ResourceEditor } from './components/ResourceEditor'
import { SyncHub } from './pages/SyncHub'
import { CMS_RESOURCES } from './pages/cmsConfig'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, phase: 'Active' },
  { id: 'appearance', label: 'Appearance Studio', icon: Palette, phase: 'Active' },
  { id: 'profile', label: 'Profile & Hero', icon: User, phase: 'Active' },
  { id: 'skills', label: 'Skills', icon: Wrench, phase: 'Active' },
  { id: 'timeline', label: 'Experience & Edu', icon: Briefcase, phase: 'Active' },
  { id: 'projects', label: 'Projects', icon: FolderGit2, phase: 'Active' },
  { id: 'certificates', label: 'Certs & Badges', icon: Award, phase: 'Active' },
  { id: 'notes', label: 'Notes / Blog', icon: BookOpen, phase: 'Active' },
  { id: 'sync', label: 'Auto-Sync Hub', icon: RefreshCw, phase: 'Active' },
  { id: 'settings', label: 'Contact & SEO', icon: Settings, phase: 'Active' },
]

export function AdminApp() {
  const [loading, setLoading] = useState(true)
  const [configured, setConfigured] = useState(true)
  const [user, setUser] = useState(null)
  const [counts, setCounts] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminApi.overview()
      setCounts(data.counts)
    } catch {
      setCounts(null)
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

  const handleLoginSuccess = async (loggedInUser) => {
    setUser(loggedInUser)
    await loadOverview()
  }

  const handleLogout = async () => {
    await authApi.logout().catch(() => {})
    setUser(null)
    setCounts(null)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] font-mono text-xs text-[#607D8B] dark:bg-[#0F111A] dark:text-[#8F93A2]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#009688]" />
        Connecting to Admin API...
      </div>
    )
  }

  if (!user) {
    return <LoginView configured={configured} onSuccess={handleLoginSuccess} />
  }

  const statCards = [
    { label: 'Projects', value: counts?.projects ?? '—', color: 'text-[#00897B] dark:text-[#80CBC4]' },
    { label: 'Certificates', value: counts?.certificates ?? '—', color: 'text-[#2E7D32] dark:text-[#C3E88D]' },
    { label: 'Skills', value: counts?.skills ?? '—', color: 'text-[#E65100] dark:text-[#FFCB6B]' },
    { label: 'Experience', value: counts?.experience ?? '—', color: 'text-[#8E24AA] dark:text-[#C792EA]' },
    { label: 'Notes', value: counts?.notes ?? '—', color: 'text-[#1E88E5] dark:text-[#82AAFF]' },
    { label: 'Pending Suggestions', value: counts?.pendingSuggestions ?? 0, color: 'text-[#D84315] dark:text-[#F78C6C]' },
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
            {NAV_ITEMS.map(({ id, label, icon: Icon, phase }) => {
              const isActive = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                    isActive
                      ? 'bg-[#E0F2F1] font-semibold text-[#00695C] dark:bg-[#80CBC4]/15 dark:text-[#80CBC4]'
                      : 'text-[#607D8B] hover:bg-slate-100 hover:text-[#37474F] dark:text-[#8F93A2] dark:hover:bg-white/[0.04] dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </span>
                  {phase !== 'Active' && (
                    <span className="hidden rounded border border-[#CFD8DC] px-1.5 py-0.5 text-[9px] text-[#78909C] md:inline dark:border-white/10 dark:text-[#8F93A2]">
                      {phase}
                    </span>
                  )}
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
                  SQLite (`node:sqlite`) seeded &amp; protected session active
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A5D6A7] bg-[#E8F5E9] px-3 py-1 text-[11px] font-semibold text-[#2E7D32] dark:border-[#C3E88D]/30 dark:bg-[#C3E88D]/15 dark:text-[#C3E88D]">
                <Database className="h-3.5 w-3.5" />
                <span>DB Connected</span>
              </span>
            </header>

            {activeTab === 'overview' ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-xl border border-[#CFD8DC] bg-white p-5 shadow-xs dark:border-[#82AAFF]/15 dark:bg-[#161925]"
                  >
                    <p className="text-[11px] text-[#607D8B] dark:text-[#8F93A2]">
                      {card.label}
                    </p>
                    <p className={`mt-2 text-3xl font-bold ${card.color}`}>
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>
            ) : activeTab === 'appearance' ? (
              <AppearanceStudio />
            ) : activeTab === 'sync' ? (
              <SyncHub onChanged={loadOverview} />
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
              <ResourceEditor
                key={activeTab}
                {...CMS_RESOURCES[activeTab]}
                onChanged={loadOverview}
              />
            ) : (
              <div className="rounded-xl border border-[#CFD8DC] bg-white p-6 text-xs text-[#607D8B] dark:border-[#82AAFF]/15 dark:bg-[#161925] dark:text-[#8F93A2]">
                <p className="font-semibold text-[#37474F] dark:text-white">
                  Queued for {NAV_ITEMS.find((i) => i.id === activeTab)?.phase}
                </p>
                <p className="mt-2 font-sans text-sm leading-relaxed">
                  Phase 1 database schema, auto-seeding, HTTP-only cookie authentication, and
                  protected routing are live. Approve the next phase to unlock this module.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminApp
