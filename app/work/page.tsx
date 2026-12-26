import type { Metadata } from "next"
import PageShell from "@/components/site/PageShell"
import WorkSection from "@/components/site/WorkSection"

export const metadata: Metadata = {
  title: "Work — Shashank Dixit",
  description:
    "Every project, numbered newest first: FoneTrace, LocalBiz AI, Locally AI and GHOSTWIRE AI — AI products, websites and apps built from concept to creation.",
  alternates: { canonical: "/work" },
}

export default function WorkPage() {
  return (
    <PageShell initialDark={false}>
      <WorkSection />
    </PageShell>
  )
}
