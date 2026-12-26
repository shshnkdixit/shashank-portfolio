import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import { certificates, type Certificate } from "./data"

function CertMark({ kind, org }: { kind: Certificate["kind"]; org: string }) {
  if (kind === "gcloud") {
    return (
      <span className="cert-org cert-org-gcloud">
        <span className="cert-org-dots" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span>
          <b>Google</b> <em>Cloud</em>
        </span>
      </span>
    )
  }
  if (kind === "azure") {
    return (
      <span className="cert-org cert-org-azure">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M2 7 10 4v7.5L2 13V7zm10-3.5L22 1v10.5l-10 1.2V3.5zM2 15l8-1.2V21l-8-2.6V15zm10-1.4L22 12.4V23l-10-3.4v-6z" fill="currentColor" />
        </svg>
        <b>{org}</b>
      </span>
    )
  }
  return (
    <span className="cert-org cert-org-nvidia">
      <b>NVIDIA</b>
    </span>
  )
}

export default function CertificatesSection() {
  return (
    <section
      id="certificates"
      className="section certificates"
      data-framer-name="Section - Certificates"
      aria-label="Certificates"
    >
      <Tone
        ground="#DBDAD7"
        colour1="#F0893B"
        colour2="#3B9FDC"
        colour3="#F3A7B4"
        strength={0.44}
      />
      <div className="shell">
        <HeadingBlock
          first="Certificates."
          second="A space for what I’ve learned."
          size="md"
          inline
        />
        <p className="certs-lede">
          A collection of courses and credentials. The cards below hold my certificates,
          issuing organisations and dates — each one earned alongside the projects on this site.
        </p>

        <div className="certs-grid">
          {certificates.map((c) => (
            <article key={c.title} className={`cert-card cert-${c.theme}`}>
              <CertMark kind={c.kind} org={c.org} />
              <div className="cert-main">
                <span className="cert-line">{c.line}</span>
                <h3 className="cert-title">{c.title}</h3>
                <span className="cert-holder">{c.holder}</span>
              </div>
              <div className="cert-foot">
                <span className="cert-seal" aria-hidden="true">
                  <i />
                  <i />
                </span>
                <span className="cert-meta">{c.meta}</span>
                <span className="cert-verified">
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Verified
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
