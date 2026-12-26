import type { Credential } from "./data"

// A seal-style certification badge: white disc, tinted ring, circular caption
// and a simple mark in the middle that changes per issuer.
export default function CertBadge({ cred }: { cred: Credential }) {
  const id = `seal-${cred.kind}-${cred.title.replace(/\W+/g, "").slice(0, 12)}`
  return (
    <svg
      className="cert-badge"
      viewBox="0 0 320 320"
      role="img"
      aria-label={`${cred.issuer} — ${cred.title} badge`}
    >
      <defs>
        <path
          id={`${id}-arc`}
          d="M 160,160 m 0,132 a 132,132 0 1,1 0,-264 a 132,132 0 1,1 0,264"
          fill="none"
        />
        <linearGradient id={`${id}-gg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4285F4" />
          <stop offset="0.45" stopColor="#34A853" />
          <stop offset="0.72" stopColor="#FBBC05" />
          <stop offset="1" stopColor="#EA4335" />
        </linearGradient>
        <linearGradient id={`${id}-az`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#50B4F5" />
          <stop offset="1" stopColor="#0B5CAB" />
        </linearGradient>
      </defs>

      <circle cx="160" cy="160" r="156" fill="#FFFFFF" />
      <circle cx="160" cy="160" r="156" fill="none" stroke="rgba(18,18,18,.08)" strokeWidth="1.5" />
      <circle cx="160" cy="160" r="110" fill="none" stroke={cred.tone} strokeWidth="10" />
      <circle cx="160" cy="160" r="96" fill="none" stroke="rgba(18,18,18,.1)" strokeWidth="1" />

      <text
        fontSize="12.5"
        fontWeight="700"
        letterSpacing="2.6"
        fill="#121212"
        fontFamily='"Inter", sans-serif'
      >
        <textPath href={`#${id}-arc`} startOffset="50%" textAnchor="middle">
          {cred.arc}
        </textPath>
      </text>

      {cred.kind === "gcloud" && (
        <g transform="translate(160 176)">
          <path
            d="M-44 18c-12 0-22-9.6-22-21.5S-56.3-25-44.4-25c4 0 7.7 1 11 2.9C-28-34.8-14.6-43 1-43c21 0 38.3 15.2 41.4 35.2C52.4-11.4 59-4.8 59 4c0 7.7-6.3 14-14 14H-44z"
            fill={`url(#${id}-gg)`}
          />
          <rect x="-30" y="-6" width="60" height="8" rx="4" fill="rgba(255,255,255,.92)" />
          <rect x="-18" y="8" width="36" height="6" rx="3" fill="rgba(255,255,255,.7)" />
        </g>
      )}
      {cred.kind === "azure" && (
        <g transform="translate(160 176)">
          <path d="M-46 -34 L-6 -44 L-6 40 L-46 28 Z" fill={`url(#${id}-az)`} opacity=".92" />
          <path d="M2 -48 L46 -58 L46 46 L2 40 Z" fill="#0078D4" />
          <path d="M2 40 L46 46 L20 20 Z" fill="#5EA8E0" opacity=".8" />
          <rect x="-34" y="-18" width="20" height="6" rx="3" fill="rgba(255,255,255,.85)" />
          <rect x="12" y="-30" width="24" height="6" rx="3" fill="rgba(255,255,255,.85)" />
          <rect x="12" y="-14" width="16" height="6" rx="3" fill="rgba(255,255,255,.6)" />
        </g>
      )}
      {cred.kind === "nvidia" && (
        <g transform="translate(160 176)">
          <rect x="-44" y="-44" width="88" height="88" rx="20" fill="#15171A" />
          <rect x="-44" y="-44" width="88" height="88" rx="20" fill="none" stroke="#76B900" strokeWidth="4" />
          <path
            d="M-26 6c14-2 26-10 34-26 2 12-2 22-10 28 8 2 16 2 24-2-6 12-18 18-32 16-8-1-14-6-16-16z"
            fill="#76B900"
          />
          <circle cx="10" cy="-10" r="6" fill="none" stroke="#76B900" strokeWidth="3" />
        </g>
      )}

      <text
        x="160"
        y="112"
        textAnchor="middle"
        fontFamily='"Inter Tight", "Inter", sans-serif'
        fontWeight="600"
        fontSize="25"
        letterSpacing="-0.6"
        fill="#121212"
      >
        {cred.badge}
      </text>
      <text
        x="160"
        y="264"
        textAnchor="middle"
        fontFamily='"Inter", sans-serif'
        fontWeight="600"
        fontSize="11"
        letterSpacing="1.6"
        fill={cred.tone}
      >
        {cred.issuer.toUpperCase()}
      </text>
    </svg>
  )
}
