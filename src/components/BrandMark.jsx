import React from 'react'

function BrandIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rounded-square terminal emblem */}
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        className="fill-[#111827] dark:fill-[#161B22]"
      />
      <rect
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="6.5"
        className="stroke-[#059669]/40 dark:stroke-[#10B981]/45"
        strokeWidth="1"
      />
      {/* Prompt chevron `>` */}
      <path
        d="M7.5 10L12.5 14L7.5 18"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Underscore `_` */}
      <path
        d="M14.25 18H19.75"
        className="stroke-[#059669] dark:stroke-[#10B981]"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Subtle neural inference node dot + hairline link */}
      <circle
        cx="20.25"
        cy="8.75"
        r="2"
        className="fill-[#059669] dark:fill-[#10B981]"
      />
      <path
        d="M15.75 11.75L18.75 9.75"
        className="stroke-[#10B981]/60"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="15.25" cy="12" r="1" fill="#FFFFFF" fillOpacity="0.85" />
    </svg>
  )
}

export function BrandMark({ variant = 'inline', className = '' }) {
  if (variant === 'badge') {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium tracking-tight text-neutral-800 shadow-2xs dark:border-neutral-800 dark:bg-[#12161E] dark:text-neutral-200 ${className}`}
      >
        <BrandIcon className="h-4 w-4 shrink-0" />
        <span>
          <span className="text-[#059669] dark:text-[#10B981]">~/</span>
          rawinference-cmd
        </span>
      </span>
    )
  }

  if (variant === 'compact') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-tight text-neutral-700 dark:text-neutral-300 ${className}`}
      >
        <BrandIcon className="h-4 w-4 shrink-0" />
        <span>
          <span className="mr-1 text-[#059669] dark:text-[#10B981]">&gt;</span>
          rawinference-cmd
        </span>
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-2.5 font-mono text-sm font-semibold tracking-tight text-[#111827] dark:text-[#E5E7EB] ${className}`}
    >
      <BrandIcon className="h-6 w-6 shrink-0" />
      <span className="inline-flex items-center">
        <span>rawinference-cmd</span>
        <span
          aria-hidden="true"
          className="brand-cursor-blink ml-1 inline-block h-[1.05em] w-[0.52em] rounded-[1px] bg-[#059669] align-middle dark:bg-[#10B981]"
        />
      </span>
    </span>
  )
}

export default BrandMark
