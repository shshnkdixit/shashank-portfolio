import Link from "next/link"
import FooterBoard from "@/components/ds/FooterBoard"
import Tone from "@/components/ds/Tone"
import { contact } from "./data"

const pages = [
  { n: "01", label: "Home", href: "/#home", route: false },
  { n: "02", label: "About", href: "/about", route: true },
  { n: "03", label: "Work", href: "/work", route: true },
  { n: "04", label: "Certifications", href: "/certifications", route: true },
  { n: "05", label: "Contact", href: "/#contact", route: false },
]

const mailIcon = (
  <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="1.8" y="3.4" width="12.4" height="9.2" rx="2" />
    <path d="m2.6 5 5.4 3.9L13.4 5" />
  </svg>
)

export default function FooterSection() {
  return (
    <footer
      id="footer"
      className="footer"
      data-framer-name="Section - Footer"
      aria-label="Site footer"
    >
      <Tone
        ground="#0B0B0B"
        colour1="#F0893B"
        colour2="#3B9FDC"
        colour3="#F3A7B4"
        strength={0.26}
        dark
      />
      <div className="shell">
        <div className="footer-board">
          <FooterBoard
            lines={[
              { line: "What I Am", grey: "" },
              { line: "Explore a shelf ?", grey: "See my complete journey." },
              { line: "Let’s build", grey: "something worth shipping." },
            ]}
            label="{time} in India · hello from Shashank’s side"
            timeZone="Asia/Kolkata"
            boardStyle="Custom"
            boardFont={{
              fontFamily: '"Inter Tight", "Inter", sans-serif',
              fontWeight: 600,
              fontStyle: "normal",
              fontSize: 120,
              letterSpacing: "-0.04em",
            }}
            ink="#FFFFFF"
            accent="#FD4701"
            dim={0.07}
            dot={9}
            phoneDot={5}
            seconds={5.5}
            hints={false}
            style={{ width: "100%", height: "100%" }}
          />
        </div>

        <div className="footer-panels">
          <div className="footer-card footer-connect">
            <span className="footer-label">Connect With Me</span>
            <div className="footer-btns">
              <a className="pill-btn accent" href={`mailto:${contact.collegeEmail}`}>
                <span className="cap">{mailIcon}</span>
                College mail
              </a>
              <a className="pill-btn" href={`mailto:${contact.personalEmail}`}>
                <span className="cap">{mailIcon}</span>
                Personal Mail
              </a>
            </div>
            <p className="footer-note">
              Prefer a quick note? Mail works best — I read everything.
            </p>
          </div>

          <div className="footer-card footer-pages">
            <div className="footer-col">
              <span className="footer-label">Pages</span>
              <ul className="footer-links">
                {pages.map((p) => (
                  <li key={p.n}>
                    {p.route ? (
                      <Link href={p.href}>
                        <span>{p.n}</span>
                        {p.label}
                      </Link>
                    ) : (
                      <a href={p.href}>
                        <span>{p.n}</span>
                        {p.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-col">
              <span className="footer-label">Follow</span>
              <div className="footer-social">
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                  <i aria-hidden="true">in</i>
                  LinkedIn
                </a>
                <a href={contact.github} target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path
                      d="M8 .8a7.2 7.2 0 0 0-2.28 14.03c.36.07.5-.16.5-.35v-1.2c-2 .43-2.43-.96-2.43-.96-.33-.83-.8-1.05-.8-1.05-.66-.45.05-.44.05-.44.72.05 1.1.74 1.1.74.65 1.1 1.69.78 2.1.6.07-.47.25-.79.46-.97-1.6-.18-3.28-.8-3.28-3.55 0-.79.28-1.43.74-1.94-.07-.18-.32-.92.07-1.9 0 0 .6-.2 1.98.74a6.9 6.9 0 0 1 3.6 0c1.37-.93 1.97-.74 1.97-.74.4.98.15 1.72.08 1.9.46.5.74 1.15.74 1.94 0 2.76-1.69 3.37-3.3 3.54.26.23.5.67.5 1.35v2c0 .2.13.43.5.36A7.2 7.2 0 0 0 8 .8z"
                      fill="currentColor"
                    />
                  </svg>
                  GitHub
                </a>
              </div>
              <p className="footer-note footer-note-sm">
                Based in India · {contact.location.split("·")[1]?.trim()}
              </p>
            </div>
          </div>
        </div>

        <p className="footer-legal">
          © 2026 Shashank Dixit · Designed and built with care · <a href="/#home">Back to top ↑</a>
        </p>
      </div>
    </footer>
  )
}
