export const QUICK_CHIPS = [
  'help',
  'whoami',
  'projects',
  'skills',
  'certs',
  'notes',
  'contact',
  'print',
  'theme',
]

export const BASE_AUTOCOMPLETE_COMMANDS = [
  'help', 'whoami', 'summary', 'experience', 'git log', 'skills', 'projects',
  'ls', 'certs', 'certificates', 'notes', 'contact', 'social', 'email',
  'date', 'history', 'cat summary.md', 'cat skills.json', 'cat experience.log',
  'cat contact.md', 'theme', 'fx', 'print', 'clear', 'sudo hire-me',
]

export const CAT_FILES = ['summary.md', 'skills.json', 'experience.log', 'contact.md']

export function makeTimestamp() {
  return new Date().toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function buildFileContent(filename, { profile, skillCategories, experience, notes }) {
  const normalized = filename.replace(/^\.\//, '').toLowerCase()
  if (normalized === 'summary.md') {
    return {
      ok: true,
      lines: [
        profile.name ? `# ${profile.name}${profile.handle ? ` (@${profile.handle})` : ''}` : '# Profile',
        [profile.role, profile.location].filter(Boolean).join(' · '),
        '',
        profile.summary || '(no summary configured yet)',
        '',
        profile.availability ? `Status: ${profile.availability}` : '',
      ].filter((line, index, lines) => line !== '' || (index > 0 && lines[index - 1] !== '')),
    }
  }
  if (normalized === 'skills.json') {
    const preview = Object.fromEntries(
      skillCategories.map((category) => [category.id, (category.skills || []).map((skill) => skill.name)]),
    )
    return { ok: true, lines: JSON.stringify(preview, null, 2).split('\n') }
  }
  if (normalized === 'experience.log') {
    return {
      ok: true,
      lines: experience.length
        ? experience.flatMap((entry) => [
            `* [${entry.period}] ${entry.role} — ${entry.organization}`,
            `  ${entry.summary}`,
            '',
          ]).slice(0, -1)
        : ['(no experience entries yet)'],
    }
  }
  if (normalized === 'contact.md') {
    return {
      ok: true,
      lines: [
        '# Contact Channels',
        `Email:    ${profile.email || '(not set)'}`,
        `GitHub:   ${profile.github || '(not set)'}`,
        `Location: ${profile.location || '(not set)'}`,
        `Status:   ${profile.availability || '(not set)'}`,
      ],
    }
  }
  if (normalized.startsWith('notes/')) {
    const slug = normalized.replace(/^notes\//, '').replace(/\.md$/, '')
    const note = notes.find((item) => item.slug.toLowerCase() === slug)
    if (note) return { ok: true, lines: [`# ${note.title} (${note.date})`, ...(note.content || [])] }
  }
  return {
    ok: false,
    lines: [`cat: ${filename}: No such file in ./`, `Available files: ${CAT_FILES.join(', ')}, notes/<slug>.md`],
  }
}
