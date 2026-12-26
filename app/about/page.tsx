import type { Metadata } from "next"
import PageShell from "@/components/site/PageShell"
import AboutSection from "@/components/site/AboutSection"

export const metadata: Metadata = {
  title: "About — Shashank Dixit",
  description:
    "About Shashank Dixit: an AI engineer and developer turning rough ideas into products people use — verification tools, AI assistants and clean interfaces.",
  alternates: { canonical: "/about" },
}

export default function AboutPage() {
  return (
    <PageShell initialDark={false}>
      <AboutSection />
    </PageShell>
  )
}
