import { AsciiProgressBar } from '../CliMotion'
import { TerminalSection } from './TerminalSection'
import { SkillIcon } from '../../lib/skillIcons'

const LEVELS = {
  Advanced: 90,
  Proficient: 70,
  Working: 50,
}

export function SkillsBlock({ categories, order }) {
  const visibleCategories = (categories || []).filter((category) => (category.skills || []).length > 0)
  const count = visibleCategories.reduce((sum, category) => sum + category.skills.length, 0)
  return (
    <div style={{ order }}>
      <TerminalSection id="skills" icon="json" command="cat ./skills.json" meta={`${count} entries`}>
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6">
          {visibleCategories.length === 0 ? (
            <p className="col-span-full text-center text-xs text-slate-500">
              No skills added yet. <a href="/admin" className="text-emerald-700 underline">Add in Admin Studio</a>
            </p>
          ) : visibleCategories.map((category) => (
            <article key={category.id} className="rounded border border-slate-200 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-[#05070A]/75">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <SkillIcon iconKey={category.iconKey} fallback="layers" className="h-4 w-4 shrink-0" />
                <span>&quot;{category.id}&quot;</span>
                <span className="text-slate-500">{category.title}</span>
              </h3>
              <div className="space-y-2">
                {(category.skills || []).map((skill) => (
                  <div key={skill.name} className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <SkillIcon iconKey={skill.iconKey} fallback="code" className="h-4 w-4 shrink-0" />
                      <span className="truncate">{skill.name}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-slate-500">
                      <AsciiProgressBar
                        value={LEVELS[skill.level] || 60}
                        width={10}
                        duration={550}
                        showPercent={false}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                      {skill.level}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </TerminalSection>
    </div>
  )
}

export default SkillsBlock
