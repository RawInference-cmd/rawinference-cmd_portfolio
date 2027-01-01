import { trackEvent } from '../../utils/analytics'
import { buildFileContent, CAT_FILES } from './commandRegistry'

export function resolveTerminalCommand(command, lower, context) {
  const {
    appendEntry,
    scrollTo,
    profile,
    experience,
    skillCategories,
    projects,
    certificates,
    notes,
    socialLinks,
    history,
    isDark,
    fxEnabled,
    toggleTheme,
    toggleFx,
  } = context

  if (lower === 'help' || lower === '?') {
    appendEntry(command, [
      'Available commands:',
      '  help              List available shell commands',
      '  whoami / summary  Print bio and jump to #summary',
      '  experience        Jump to #experience (alias: git log)',
      '  skills            Jump to #skills',
      '  projects / ls     List projects and jump to #projects',
      '  certs             List credentials and jump to #certificates',
      '  notes             List notes and jump to #notes',
      '  contact           Print contact details and jump to #contact',
      '  social / email    Show profile links or copy email',
      '  date / history    Print current date or recent commands',
      `  cat <file>        Read ${CAT_FILES.join(', ')}, notes/<slug>.md`,
      '  theme / fx        Toggle theme or scanlines',
      '  print / clear     Print CV or clear output',
      '  sudo hire-me      Open #contact',
    ])
  } else if (lower === 'whoami' || lower === 'summary') {
    appendEntry(command, [
      `${profile.name || 'Profile'}${profile.handle ? ` (@${profile.handle})` : ''}${profile.role ? ` — ${profile.role}` : ''}`,
      profile.summary || 'Open /admin to add your profile details.',
      '→ scrolling to #summary',
    ], 'accent')
    scrollTo('summary')
  } else if (lower === 'experience' || lower === 'git log' || lower.startsWith('git log ')) {
    appendEntry(command, [...(experience.length
      ? experience.map((item) => `* ${item.period}  ${item.role} @ ${item.organization}`)
      : ['(no experience entries yet)']), '→ scrolling to #experience'])
    scrollTo('experience')
  } else if (lower === 'skills') {
    appendEntry(command, [...(skillCategories.length
      ? skillCategories.map((category) => `${category.title.padEnd(14)} ${(category.skills || []).map((skill) => skill.name).join(', ')}`)
      : ['(no skills added yet)']), '→ scrolling to #skills'])
    scrollTo('skills')
  } else if (lower === 'projects' || lower === 'ls' || lower.startsWith('ls ')) {
    appendEntry(command, [...(projects.length
      ? projects.map((project) => `drwxr-xr-x  ${project.title} [${project.category}]`)
      : ['(no projects added yet)']), '→ scrolling to #projects'])
    scrollTo('projects')
  } else if (lower === 'certs' || lower === 'certificates') {
    appendEntry(command, [...(certificates.length
      ? certificates.map((cert) => `[GOODSIG] ${cert.title} — ${cert.issuer}`)
      : ['(no certificates added yet)']), '→ scrolling to #certificates'])
    scrollTo('certificates')
  } else if (lower === 'notes') {
    appendEntry(command, [...(notes.length
      ? notes.map((note) => `-rw-r--r--  ./notes/${note.slug}.md  (${note.date})`)
      : ['(no notes added yet)']), '→ scrolling to #notes'])
    scrollTo('notes')
  } else if (lower === 'contact') {
    appendEntry(command, [
      `email:    ${profile.email || '(not set)'}`,
      `github:   ${profile.github || '(not set)'}`,
      `location: ${profile.location || '(not set)'}`,
      '→ scrolling to #contact',
    ], 'accent')
    scrollTo('contact')
  } else if (lower === 'social') {
    appendEntry(command, socialLinks.length
      ? socialLinks.map((social) => `${social.label.padEnd(11)} ${social.url}`)
      : ['(no social links added yet)'], 'accent')
  } else if (lower === 'email') {
    if (!profile.email) return appendEntry(command, ['Email is not configured yet.'], 'warn')
    if (!navigator.clipboard?.writeText) {
      return appendEntry(command, [`Clipboard unavailable. Copy this address: ${profile.email}`], 'warn')
    }
    navigator.clipboard.writeText(profile.email)
      .then(() => appendEntry(command, [`Email: ${profile.email}`, '[ OK ] Copied to clipboard'], 'accent'))
      .catch(() => appendEntry(command, [`Could not access clipboard. Copy this address: ${profile.email}`], 'warn'))
  } else if (lower === 'date') {
    appendEntry(command, [new Date().toString()])
  } else if (lower === 'history') {
    appendEntry(command, history.length
      ? history.map((item, index) => `${String(index + 1).padStart(2)}  ${item}`)
      : ['(no command history yet)'])
  } else if (lower === 'cat' || lower.startsWith('cat ')) {
    const filename = command.slice(4).trim()
    const result = filename
      ? buildFileContent(filename, { profile, skillCategories, experience, notes })
      : { ok: false, lines: ['usage: cat <file>', `files: ${CAT_FILES.join('  ')}`] }
    appendEntry(command, result.lines, result.ok ? 'default' : 'error')
  } else if (lower === 'theme') {
    toggleTheme?.()
    appendEntry(command, [`Theme switched → ${isDark ? 'Material Lighter' : 'Material Ocean Dark'}`], 'accent')
  } else if (lower === 'fx') {
    toggleFx?.()
    appendEntry(command, [`CRT scanlines FX → ${fxEnabled ? 'off' : 'on'}`], 'accent')
  } else if (lower === 'print') {
    context.print(command)
  } else if (lower === 'sudo hire-me') {
    trackEvent('sudo_hire_me')
    appendEntry(command, [
      '[sudo] password for recruiter: ********',
      '[ OK ] ACCESS GRANTED — excellent engineering judgment detected.',
      `[ OK ] Initiating direct line to ${profile.name || 'the owner'}${profile.email ? ` (${profile.email})` : ''}`,
      '→ scrolling to #contact',
    ], 'accent', 'sudo-hire-me')
    scrollTo('contact')
  } else {
    appendEntry(command, [`zsh: command not found: ${command}`, "Type 'help' to see available commands."], 'error')
  }
}
