import { useState } from 'react'
import { ExternalLink, ShieldCheck } from 'lucide-react'
import { safeUrl } from '../../lib/url'
import { trackEvent } from '../../utils/analytics'
import { TerminalModal } from './TerminalModal'
import { TerminalSection } from './TerminalSection'

export function CertsBlock({ certificates, order }) {
  const [selected, setSelected] = useState(null)
  return (
    <div style={{ order }}>
      <TerminalSection id="certificates" icon="certs" command="gpg --verify ./certs" meta={`${certificates.length} valid signatures`}>
        <div className="grid gap-3.5 p-4 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
          {certificates.length === 0 && <p className="col-span-full text-center text-xs text-slate-500">No credentials yet. <a href="/admin" className="text-emerald-700 underline">Add in Admin Studio</a></p>}
          {certificates.map((cert) => (
            <button
              key={cert.id}
              type="button"
              onClick={() => {
                trackEvent('cert_view', { id: cert.id })
                setSelected(cert)
              }}
              className="rounded border border-slate-200 bg-slate-50/60 p-4 text-left hover:border-emerald-500/50 dark:border-white/10 dark:bg-[#05070A]/70"
            >
              {safeUrl(cert.imageUrl) && <img src={safeUrl(cert.imageUrl)} alt={`${cert.title} badge`} loading="lazy" decoding="async" className="mb-3 aspect-video w-full rounded object-contain" />}
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3 w-3" /> [GOODSIG]
              </span>
              <h3 className="mt-2 text-sm font-semibold">{cert.title}</h3>
              <p className="mt-1 text-[11px] text-slate-500">issuer: {cert.issuer}</p>
              <p className="mt-3 border-t border-slate-200 pt-2 text-[10px] text-slate-500 dark:border-white/10">{cert.category} · {cert.badgeText}</p>
            </button>
          ))}
        </div>
      </TerminalSection>
      {selected && (
        <TerminalModal title={`gpg --show-cert ${selected.id}`} onClose={() => setSelected(null)}>
          <div className="space-y-3">
            {safeUrl(selected.imageUrl) && <img src={safeUrl(selected.imageUrl)} alt={`${selected.title} badge`} loading="lazy" decoding="async" className="max-h-60 w-full rounded object-contain" />}
            <h2 className="text-base font-semibold">{selected.title}</h2>
            <p className="text-xs text-sky-700">issuer: {selected.issuer}</p>
            <p className="text-sm">{selected.summary}</p>
            <ul className="list-disc space-y-1 pl-5 text-xs">{(selected.highlights || []).map((line) => <li key={line}>{line}</li>)}</ul>
            {safeUrl(selected.verifyUrl) && (
              <a href={safeUrl(selected.verifyUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">
                <ExternalLink className="h-3.5 w-3.5" /> Verify Credential
              </a>
            )}
          </div>
        </TerminalModal>
      )}
    </div>
  )
}

export default CertsBlock
