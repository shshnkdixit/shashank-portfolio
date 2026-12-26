import type { Metadata } from "next"
import PageShell from "@/components/site/PageShell"
import ContactSection from "@/components/site/ContactSection"

export const metadata: Metadata = {
  title: "Contact — Shashank Dixit",
  description:
    "Get in touch with Shashank Dixit — email, phone, LinkedIn and GitHub. Send a project enquiry, a role or just an idea worth poking at.",
  alternates: { canonical: "/contact" },
}

export default function ContactPage() {
  return (
    <PageShell initialDark={false}>
      <ContactSection />
    </PageShell>
  )
}
