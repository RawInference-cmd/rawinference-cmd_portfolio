import { usePortfolio } from '../lib/PortfolioContext'
import { safeUrl } from '../lib/url'

function formatShortUrl(url) {
  if (!url || typeof url !== 'string') return ''
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '')
}

function getLevelWidth(level) {
  switch (String(level || '').toLowerCase()) {
    case 'advanced':
      return '92%'
    case 'proficient':
      return '78%'
    case 'working':
      return '62%'
    case 'native':
      return '100%'
    case 'fluent':
      return '88%'
    case 'professional':
      return '85%'
    default:
      return '75%'
  }
}

function SectionHeading({ index, title }) {
  return (
    <div className="mb-2.5 flex items-center gap-2 border-b border-slate-200 pb-1">
      <span className="h-3.5 w-1 rounded-full bg-[#00796B]" />
      <h2 className="font-cv text-[11px] font-bold tracking-[0.08em] text-[#0F172A] uppercase">
        {title}
      </h2>
      <span className="ml-auto font-mono text-[8.5px] font-medium text-[#00796B]">
        {index}
      </span>
    </div>
  )
}

export function PrintableCv() {
  const {
    profile,
    stats,
    experience,
    projects,
    skillCategories,
    certificates,
    languages,
    socialLinks,
  } = usePortfolio()

  const avatarSrc = safeUrl(profile.avatarUrl)
  const githubHref = safeUrl(profile.github)
  const emailHref = profile.email ? safeUrl(`mailto:${profile.email}`, { allowMailto: true }) : null
  const githubDisplay = formatShortUrl(profile.github)

  return (
    <article
      aria-label="Printable Executive Curriculum Vitae"
      className="print-cv-root font-cv hidden bg-white text-[#0F172A] print:block"
    >
      {/* ==================== PAGE 1 ==================== */}
      <section className="print-cv-page print-page-break">
        <div className="space-y-4">
          {/* Executive Header */}
          <header className="flex items-center justify-between gap-4 border-b-2 border-[#00796B] pb-3.5">
            <div className="flex min-w-0 items-center gap-3.5">
              {avatarSrc && (
                <img
                  src={avatarSrc}
                  alt={profile.name ? `${profile.name} portrait` : 'Portrait'}
                  loading="lazy"
                  decoding="async"
                  className="h-[68px] w-[68px] shrink-0 rounded-xl border border-slate-300 object-cover object-top"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h1 className="font-cv text-[22px] leading-tight font-bold tracking-tight text-[#0F172A]">
                    {profile.name}
                  </h1>
                  {profile.handle && (
                    <span className="rounded bg-[#E0F2F1] px-1.5 py-0.5 font-mono text-[8.5px] font-semibold text-[#00695C]">
                      @{profile.handle}
                    </span>
                  )}
                </div>
                {profile.role && (
                  <p className="mt-0.5 text-[11.5px] font-semibold text-[#00796B]">
                    {profile.role}
                  </p>
                )}
                {(profile.location || profile.availability) && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[8.8px] text-slate-600">
                    {profile.location && <span>{profile.location}</span>}
                    {profile.location && profile.availability && (
                      <span className="text-slate-300">|</span>
                    )}
                    {profile.availability && (
                      <span className="font-medium text-[#00695C]">
                        {profile.availability}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 space-y-1 text-right font-mono text-[8.2px] text-slate-600">
              {emailHref && (
                <div>
                  <a href={emailHref}>{profile.email}</a>
                </div>
              )}
              {githubHref && (
                <div>
                  <a href={githubHref}>{githubDisplay}</a>
                </div>
              )}
              {profile.brand && (
                <div className="text-slate-500">
                  Brand: {profile.brand}
                  {profile.legacyHandle ? ` (${profile.legacyHandle})` : ''}
                </div>
              )}
            </div>
          </header>

          {/* 01 Profile Summary + KPI Strip */}
          <div className="print-avoid-break">
            <SectionHeading index="01" title="Profile Summary" />
            <p className="text-[9.5px] leading-[1.52] text-slate-700">
              {profile.summary}
            </p>
            {stats.length > 0 && (
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {stats.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-[13px] font-bold text-[#00796B]">
                        {item.value}
                      </span>
                      <span className="text-[9px] font-semibold text-[#0F172A]">
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[8px] leading-snug text-slate-500">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 02 Experience */}
          {experience.length > 0 && (
          <div>
            <SectionHeading index="02" title="Experience & Engineering Track" />
            <div className="space-y-3">
              {experience.map((item) => (
                <div
                  key={item.id}
                  className="print-avoid-break rounded-md border border-slate-200 border-l-[3px] border-l-[#00796B] bg-white px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[10.5px] font-bold text-[#0F172A]">
                        {item.role}
                      </h3>
                      <p className="text-[9px] font-semibold text-[#00796B]">
                        {item.organization}
                        <span className="font-normal text-slate-400"> · </span>
                        <span className="font-normal text-slate-600">{item.type}</span>
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono text-[8px] text-slate-600">
                      <div className="font-semibold text-[#0F172A]">{item.period}</div>
                      <div>{item.location}</div>
                    </div>
                  </div>

                  <p className="mt-1 text-[8.8px] leading-[1.42] text-slate-600">
                    {item.summary}
                  </p>

                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[8.7px] leading-[1.42] text-slate-700">
                    {item.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>

                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {item.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[7.6px] font-medium text-slate-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}

          {/* 03 Selected Projects (2x2 Grid) */}
          {projects.length > 0 && (
          <div className="print-avoid-break">
            <SectionHeading index="03" title="Selected Projects" />
            <div className="grid grid-cols-2 gap-2.5">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="print-avoid-break flex flex-col justify-between rounded-md border border-slate-200 border-t-2 border-t-[#00796B] bg-slate-50/70 px-3 py-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[9.8px] font-bold leading-snug text-[#0F172A]">
                        {project.title}
                      </h3>
                      <span className="shrink-0 rounded bg-[#E0F2F1] px-1.5 py-0.5 font-mono text-[7.3px] font-semibold text-[#00695C]">
                        {project.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[8.5px] leading-[1.4] text-slate-700">
                      {project.shortDescription}
                    </p>
                    {project.highlights?.[0] && (
                      <p className="mt-1 text-[8px] leading-[1.35] text-slate-600">
                        • {project.highlights[0]}
                      </p>
                    )}
                  </div>

                  <div className="mt-2 space-y-1.5">
                    <div className="flex flex-wrap gap-1">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[7.4px] text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="font-mono text-[7.4px] text-[#00796B]">
                      {formatShortUrl(project.repoUrl)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}
        </div>

        {/* Page 1 Footer */}
        <footer className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 font-mono text-[7.8px] text-slate-500">
          <span>
            {profile.name} · @{profile.handle} · {profile.role}
          </span>
          <span>Page 1 of 2</span>
        </footer>
      </section>

      {/* ==================== PAGE 2 ==================== */}
      <section className="print-cv-page">
        <div className="space-y-4">
          {/* Running Header */}
          <header className="flex items-baseline justify-between border-b-2 border-[#00796B] pb-2">
            <div className="flex items-baseline gap-2">
              <span className="text-[14px] font-bold text-[#0F172A]">
                {profile.name}
              </span>
              <span className="text-[9.5px] font-medium text-[#00796B]">
                {profile.role}
              </span>
            </div>
            <span className="font-mono text-[8.2px] text-slate-500">
              @{profile.handle} · Curriculum Vitae
            </span>
          </header>

          {/* 04 Technical Skills (2x2 Grid) */}
          {skillCategories.length > 0 && (
          <div className="print-avoid-break">
            <SectionHeading index="04" title="Technical Skills" />
            <div className="grid grid-cols-2 gap-3">
              {skillCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-md border border-slate-200 bg-white px-3 py-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1">
                    <h3 className="text-[10px] font-bold text-[#0F172A]">
                      {cat.title}
                    </h3>
                    <span className="font-mono text-[7.5px] font-medium text-[#00796B]">
                      {cat.skills.length} tools
                    </span>
                  </div>
                  <p className="mt-1 text-[8px] leading-[1.38] text-slate-500">
                    {cat.description}
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {cat.skills.map((skill) => (
                      <div key={skill.name}>
                        <div className="flex items-center justify-between text-[8.4px]">
                          <span className="font-medium text-slate-800">
                            {skill.name}
                          </span>
                          <span className="font-mono text-[7.4px] text-slate-500">
                            {skill.level}
                          </span>
                        </div>
                        <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#00796B]"
                            style={{ width: getLevelWidth(skill.level) }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}

          {/* 05 Certifications & Verified Credentials */}
          {certificates.length > 0 && (
          <div className="print-avoid-break">
            <SectionHeading index="05" title="Certifications & Verified Credentials" />
            <div className="grid grid-cols-2 gap-2.5">
              {certificates.map((cert, idx) => {
                const isLastOdd =
                  idx === certificates.length - 1 && certificates.length % 2 === 1
                return (
                  <div
                    key={cert.id}
                    className={`print-avoid-break rounded-md border border-slate-200 border-l-[3px] border-l-[#00796B] bg-slate-50/70 px-3 py-2.5 ${
                      isLastOdd ? 'col-span-2' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[9.6px] font-bold leading-snug text-[#0F172A]">
                          {cert.title}
                        </h3>
                        <p className="text-[8.2px] font-semibold text-[#00796B]">
                          {cert.issuer}
                          <span className="font-normal text-slate-400"> · </span>
                          <span className="font-normal text-slate-600">
                            {cert.category}
                          </span>
                        </p>
                      </div>
                      <span className="shrink-0 rounded bg-[#E0F2F1] px-1.5 py-0.5 font-mono text-[7.4px] font-semibold text-[#00695C]">
                        {cert.badgeText}
                      </span>
                    </div>

                    <p className="mt-1 text-[8.3px] leading-[1.4] text-slate-700">
                      {cert.summary}
                    </p>

                    {cert.highlights?.[0] && (
                      <p className="mt-1 text-[7.9px] leading-[1.35] text-slate-600">
                        • {cert.highlights[0]}
                      </p>
                    )}

                    <div className="mt-1.5 font-mono text-[7.4px] text-slate-500">
                      Verify: {formatShortUrl(cert.verifyUrl)}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          )}

          {/* 06 Languages & Focus  |  07 Contact & Profiles */}
          <div className="print-avoid-break grid grid-cols-2 gap-3">
            {/* Left: Languages + Core Focus */}
            <div className="space-y-3">
              {languages.length > 0 && (
              <div>
                <SectionHeading index="06" title="Languages" />
                <div className="space-y-2 rounded-md border border-slate-200 bg-white px-3 py-2.5">
                  {languages.map((lang) => (
                    <div key={lang.name}>
                      <div className="flex items-center justify-between text-[8.8px]">
                        <span className="font-semibold text-[#0F172A]">
                          {lang.name}
                        </span>
                        <span className="font-mono text-[7.8px] text-[#00796B]">
                          {lang.level}
                        </span>
                      </div>
                      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#00796B]"
                          style={{ width: getLevelWidth(lang.level) }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )}

              <div className="rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                <h3 className="text-[9.2px] font-bold tracking-[0.04em] text-[#0F172A] uppercase">
                  Core Engineering Focus
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[8.4px] leading-[1.42] text-slate-700">
                  <li>
                    Full-stack web platforms with React, Tailwind CSS, Vite, PHP/Laravel, and Node.js.
                  </li>
                  <li>
                    Multi-agent AI workflows, structured tool calling, and Gemini API orchestration.
                  </li>
                  <li>
                    Cloud-native Go APIs, Firestore, Docker, Kubernetes, and Linux operations.
                  </li>
                </ul>
              </div>
            </div>

            {/* Right: Contact & Social Profiles */}
            <div>
              <SectionHeading index="07" title="Contact & Profiles" />
              <div className="space-y-2 rounded-md border border-slate-200 bg-white px-3 py-2.5">
                <div className="border-b border-slate-100 pb-1.5">
                  <div className="font-mono text-[7.4px] font-semibold tracking-wider text-slate-400 uppercase">
                    Location & Status
                  </div>
                  <div className="mt-0.5 text-[8.8px] font-semibold text-[#0F172A]">
                    {profile.location}
                  </div>
                  <div className="text-[8.2px] text-[#00796B]">
                    {profile.availability}
                  </div>
                </div>

                {socialLinks.map((social) => (
                  <div
                    key={social.id}
                    className="flex items-start justify-between gap-2 border-b border-slate-100 pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <span className="text-[8.5px] font-semibold text-slate-700">
                      {social.label}
                    </span>
                    <span className="max-w-[68%] break-all text-right font-mono text-[7.8px] text-[#00796B]">
                      {social.id === 'email'
                        ? profile.email
                        : formatShortUrl(social.url) || social.handle}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subtle Executive Summary Strip */}
          <div className="print-avoid-break rounded-md border border-[#B2DFDB] bg-[#F2FBF9] px-3.5 py-2.5">
            <p className="text-[8.5px] leading-[1.48] text-slate-700">
              <span className="font-semibold text-[#00695C]">About this CV: </span>
              {profile.tagline} Interactive terminal portfolio, live CLI shell, and full project details available at{' '}
              <span className="font-mono font-medium text-[#00695C]">
                {githubDisplay}
              </span>
              .
            </p>
          </div>
        </div>

        {/* Page 2 Footer */}
        <footer className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 font-mono text-[7.8px] text-slate-500">
          <span>
            {profile.name} · @{profile.handle} · Generated from interactive portfolio
          </span>
          <span>Page 2 of 2</span>
        </footer>
      </section>
    </article>
  )
}
