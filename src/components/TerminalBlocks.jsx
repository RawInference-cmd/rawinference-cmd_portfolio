import { useMemo } from 'react'
import { usePortfolio } from '../lib/PortfolioContext'
import { AboutBlock } from './terminal/AboutBlock'
import { CertsBlock } from './terminal/CertsBlock'
import { ContactBlock } from './terminal/ContactBlock'
import { NotesBlock } from './terminal/NotesBlock'
import { ProjectsBlock } from './terminal/ProjectsBlock'
import { SkillsBlock } from './terminal/SkillsBlock'

const DEFAULT_ORDER = ['experience', 'skills', 'projects', 'certificates', 'notes', 'contact']

export function TerminalBlocks() {
  const {
    profile,
    experience,
    education,
    skillCategories,
    projectCategories,
    projects,
    certificates,
    notes,
    socialLinks,
    theme,
  } = usePortfolio()

  const order = useMemo(() => {
    const configured = Array.isArray(theme?.sections) ? theme.sections : []
    const positions = new Map(configured.map((section, index) => [
      section.id,
      Number.isFinite(section.order) ? section.order : index,
    ]))
    return [...DEFAULT_ORDER].sort((a, b) =>
      (positions.get(a) ?? DEFAULT_ORDER.indexOf(a) + 100) -
      (positions.get(b) ?? DEFAULT_ORDER.indexOf(b) + 100)
    )
  }, [theme])

  const visible = (id) => {
    const section = theme?.sections?.find((item) => item.id === id)
    return section?.visible !== false
  }

  return (
    <div className="flex flex-col gap-6 font-mono">
      {visible('experience') && <AboutBlock experience={experience} education={education} order={order.indexOf('experience')} />}
      {visible('skills') && <SkillsBlock categories={skillCategories} order={order.indexOf('skills')} />}
      {visible('projects') && <ProjectsBlock projects={projects} categories={projectCategories} order={order.indexOf('projects')} />}
      {visible('certificates') && <CertsBlock certificates={certificates} order={order.indexOf('certificates')} />}
      {visible('notes') && <NotesBlock notes={notes} order={order.indexOf('notes')} />}
      {visible('contact') && <ContactBlock profile={profile} socialLinks={socialLinks} order={order.indexOf('contact')} />}
    </div>
  )
}

export default TerminalBlocks
