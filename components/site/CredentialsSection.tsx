"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import CertBadge from "./CertBadge"
import DotSteps from "./DotSteps"
import { credentials } from "./data"

const pad2 = (n: number) => String(n).padStart(2, "0")
const DWELL = 6500

function IssuerMark({ kind }: { kind: string }) {
  return (
    <span className={`cred-mark cred-mark-${kind}`} aria-hidden="true">
      {kind === "gcloud" && (
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path
            d="M7 17a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17.1 8.6 4.2 4.2 0 0 1 16.6 17H7z"
            fill="currentColor"
          />
        </svg>
      )}
      {kind === "azure" && (
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M2 7 10 4v7.5L2 13V7zm10-3.5L22 1v10.5l-10 1.2V3.5zM2 15l8-1.2V21l-8-2.6V15zm10-1.4L22 12.4V23l-10-3.4v-6z" fill="currentColor" />
        </svg>
      )}
      {kind === "nvidia" && (
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path
            d="M4 13c5-1 9-4 12-10 1 5-1 9-5 11 3 1 6 0 9-2-2 5-7 7-12 6-3-1-4-3-4-5z"
            fill="currentColor"
          />
        </svg>
      )}
    </span>
  )
}

export default function CredentialsSection() {
  const [cur, setCur] = useState(0)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const n = credentials.length
  const timer = useRef<number | null>(null)

  const go = useCallback(
    (dir: number) => setCur((c) => (c + dir + n) % n),
    [n]
  )

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries[entries.length - 1].isIntersecting),
      { rootMargin: "10% 0px 10% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || !inView) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (still) return
    timer.current = window.setTimeout(() => setCur((c) => (c + 1) % n), DWELL)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [cur, paused, inView, n])

  const active = credentials[cur]

  return (
    <section
      ref={rootRef}
      id="certifications"
      className="section credentials"
      data-framer-name="Section - Credentials"
      aria-label="Credentials and certifications"
    >
      <Tone
        ground="#DCDAD7"
        colour1="#3B9FDC"
        colour2="#F0893B"
        colour3="#F3A7B4"
        strength={0.5}
      />
      <div className="shell">
        <div className="cred-head">
          <HeadingBlock
            first="Credentials & Certifications."
            second="Learning. Certified. Growing."
            size="md"
          />
          <Link className="pill-btn accent cred-cta" href="/certifications">
            <span className="cap">
              <DotSteps cell={4} dot={3} />
            </span>
            Explore Certifications
          </Link>
        </div>

        <div
          className="cred-stage"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <ul className="cred-list" aria-label="Certifications">
            {credentials.map((c, i) => (
              <li key={c.title} className={i === cur ? "on" : ""}>
                <button
                  type="button"
                  onClick={() => setCur(i)}
                  aria-pressed={i === cur}
                  aria-label={`Show ${c.issuer} ${c.title}`}
                >
                  <IssuerMark kind={c.kind} />
                  <span className="cred-names">
                    <strong>{c.issuer}</strong>
                    <em>{c.title}</em>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="cred-badge-wrap">
            <div className="cred-badge-anim" key={cred_uid(active)}>
              <CertBadge cred={active} />
            </div>
          </div>

          <div className="cred-copy">
            <p className="cred-text" key={`t-${cred_uid(active)}`}>
              {active.text}
            </p>
            <div className="cred-tags" key={`g-${cred_uid(active)}`}>
              {active.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <p className="cred-cap">
              <i aria-hidden="true" />
              {active.issuer} · {active.title}
            </p>
          </div>
        </div>

        <div className="cred-ctl">
          <div className="cred-bar">
            <button type="button" onClick={() => go(-1)} aria-label="Previous certification">
              <DotSteps cell={4} dot={3} flip />
            </button>
            <span className="cred-count" aria-live="polite">
              <strong>{pad2(cur + 1)}</strong>
              <em>/ {pad2(n)}</em>
            </span>
            <button type="button" onClick={() => go(1)} aria-label="Next certification">
              <DotSteps cell={4} dot={3} />
            </button>
          </div>
          <div className="cred-progress" aria-hidden="true">
            {credentials.map((c, i) => (
              <i key={c.title} className={i === cur ? "on" : ""} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function cred_uid(c: { issuer: string; title: string }) {
  return `${c.issuer}-${c.title}`.replace(/\s+/g, "-").toLowerCase()
}
