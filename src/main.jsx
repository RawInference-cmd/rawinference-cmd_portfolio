import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import NotFound from './components/NotFound.jsx'

// oxlint-disable-next-line react/only-export-components
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

// oxlint-disable-next-line react/only-export-components
function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] font-mono text-xs text-[#607D8B] dark:bg-[#0F111A] dark:text-[#8F93A2]">
      <div className="flex items-center gap-2.5 rounded-lg border border-[#CFD8DC] bg-white px-4 py-3 shadow-sm dark:border-[#82AAFF]/20 dark:bg-[#161925]">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#009688] border-t-transparent dark:border-[#80CBC4] dark:border-t-transparent" />
        <span>Loading Admin Studio…</span>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<AdminLoadingFallback />}>
                <AdminApp />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
)
