"use client"

import { useState } from "react"
import DotSteps from "./DotSteps"
import { contact } from "./data"

// No backend on this static portfolio: the form composes a ready-to-send email
// in the visitor's mail app instead of posting the message anywhere.
export default function ContactForm() {
  const [sent, setSent] = useState(false)

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get("name") || "").trim()
    const email = String(form.get("email") || "").trim()
    const message = String(form.get("message") || "").trim()
    const subject = encodeURIComponent(`Project enquiry from ${name || "a visitor"}`)
    const body = encodeURIComponent(`${message}\n\n— ${name}${email ? ` (${email})` : ""}`)
    window.location.href = `mailto:${contact.personalEmail}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <div className="cf-row">
        <label className="cf-field">
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" required placeholder="Your name" />
        </label>
        <label className="cf-field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </label>
      </div>
      <label className="cf-field">
        <span>Message</span>
        <textarea
          name="message"
          rows={5}
          required
          placeholder="Tell me about the idea, the problem, or the role…"
        />
      </label>
      <div className="cf-foot">
        <p className="cf-note">
          {sent
            ? "Your mail app should be opening with the message ready to send."
            : "This opens your mail app with everything filled in — nothing is stored on the site."}
        </p>
        <button className="pill-btn accent" type="submit">
          <span className="cap">
            <DotSteps cell={4} dot={3} />
          </span>
          Send message
        </button>
      </div>
    </form>
  )
}
