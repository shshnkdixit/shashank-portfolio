import type { Metadata } from "next"
import PageShell from "@/components/site/PageShell"
import CertificatesSection from "@/components/site/CertificatesSection"

export const metadata: Metadata = {
  title: "Certifications — Shashank Dixit",
  description:
    "Certificates and credentials: Google Cloud Associate Cloud Engineer, Google Cloud Digital Leader, Microsoft Azure Fundamentals and NVIDIA AI Infrastructure.",
  alternates: { canonical: "/certifications" },
}

export default function CertificationsPage() {
  return (
    <PageShell initialDark={false}>
      <CertificatesSection />
    </PageShell>
  )
}
