import { CvMain } from './components/CvMain'
import { CvSidebar } from './components/CvSidebar'
import { CvToolbar } from './components/CvToolbar'
import { useTheme } from './hooks/useTheme'

function App() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div
      id="top"
      className="min-h-screen bg-[#F4F5F7] text-slate-900 transition-colors duration-200 dark:bg-[#0B0E14] dark:text-slate-100 print:min-h-0 print:bg-white print:text-slate-900"
    >
      <CvToolbar isDark={isDark} toggleTheme={toggleTheme} />

      <main className="px-0 pb-0 sm:px-4 sm:pb-8 lg:px-6 print:p-0">
        <div className="cv-sheet mx-auto my-0 max-w-[1160px] overflow-x-clip bg-white sm:my-8 sm:rounded-lg sm:border sm:border-slate-200 sm:shadow-sm dark:bg-[#11151D] dark:sm:border-slate-800/90 print:my-0 print:max-w-none print:rounded-none print:border-0 print:bg-white print:shadow-none">
          <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] print:grid-cols-[31%_69%]">
            <CvSidebar />
            <CvMain />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
