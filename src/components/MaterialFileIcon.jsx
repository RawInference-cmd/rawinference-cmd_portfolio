import {
  FileCode2,
  FileJson,
  FileText,
  FolderGit2,
  GitBranch,
  Mail,
  ShieldCheck,
} from 'lucide-react'

const ICON_MAP = {
  markdown: {
    Icon: FileText,
    className: 'bg-[#E3F2FD] text-[#1E88E5] border-[#90CAF9]/70 dark:bg-[#82AAFF]/15 dark:text-[#82AAFF] dark:border-[#82AAFF]/30',
    label: 'MD',
  },
  git: {
    Icon: GitBranch,
    className: 'bg-[#F3E5F5] text-[#8E24AA] border-[#CE93D8]/70 dark:bg-[#C792EA]/15 dark:text-[#C792EA] dark:border-[#C792EA]/30',
    label: 'GIT',
  },
  json: {
    Icon: FileJson,
    className: 'bg-[#FFF3E0] text-[#E65100] border-[#FFCC80]/70 dark:bg-[#FFCB6B]/15 dark:text-[#FFCB6B] dark:border-[#FFCB6B]/30',
    label: 'JSON',
  },
  projects: {
    Icon: FolderGit2,
    className: 'bg-[#E0F2F1] text-[#00897B] border-[#80CBC4]/70 dark:bg-[#80CBC4]/15 dark:text-[#80CBC4] dark:border-[#80CBC4]/30',
    label: 'DIR',
  },
  certs: {
    Icon: ShieldCheck,
    className: 'bg-[#E8F5E9] text-[#2E7D32] border-[#A5D6A7]/70 dark:bg-[#C3E88D]/15 dark:text-[#C3E88D] dark:border-[#C3E88D]/30',
    label: 'GPG',
  },
  mail: {
    Icon: Mail,
    className: 'bg-[#FBE9E7] text-[#D84315] border-[#FFAB91]/70 dark:bg-[#F78C6C]/15 dark:text-[#F78C6C] dark:border-[#F78C6C]/30',
    label: 'CFG',
  },
  default: {
    Icon: FileCode2,
    className: 'bg-[#ECEFF1] text-[#455A64] border-[#CFD8DC] dark:bg-white/10 dark:text-slate-300 dark:border-white/15',
    label: 'FILE',
  },
}

/**
 * VS Code Material Icon Theme inspired color-coded file/folder badge.
 */
export function MaterialFileIcon({ type = 'default', className = '' }) {
  const entry = ICON_MAP[type] || ICON_MAP.default
  const { Icon } = entry

  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${entry.className} ${className}`.trim()}
    >
      <Icon className="h-3 w-3" />
    </span>
  )
}

export default MaterialFileIcon
