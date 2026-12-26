import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import ContactForm from "./ContactForm"
import { contact } from "./data"

const rows = [
  { label: "Email", value: contact.personalEmail, href: `mailto:${contact.personalEmail}` },
  { label: "College mail", value: contact.collegeEmail, href: `mailto:${contact.collegeEmail}` },
  { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s+/g, "")}` },
  { label: "LinkedIn", value: "Connect on LinkedIn", href: contact.linkedin, external: true },
  { label: "GitHub", value: "See the code", href: contact.github, external: true },
  { label: "Location", value: contact.location },
  { label: "Education", value: contact.education },
]

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="section contact"
      data-framer-name="Section - Contact"
      aria-label="Contact"
    >
      <Tone
        ground="#DBDAD7"
        colour1="#3B9FDC"
        colour2="#F3A7B4"
        colour3="#F0893B"
        strength={0.46}
      />
      <div className="shell">
        <div className="contact-grid">
          <div className="contact-intro">
            <HeadingBlock first="Contact." second="Connect With Me." size="md" />
            <p className="contact-lede">
              Have a project, a role, or just an idea worth poking at? Pick whichever channel
              suits you — I usually reply within a day.
            </p>

            <dl className="contact-list">
              {rows.map((r) => (
                <div key={r.label} className="contact-row">
                  <dt>{r.label}</dt>
                  <dd>
                    {r.href ? (
                      <a
                        href={r.href}
                        {...(r.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {r.value}
                      </a>
                    ) : (
                      r.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="contact-card">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
