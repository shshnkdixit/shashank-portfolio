import PageShell from "@/components/site/PageShell"
import HeroSection from "@/components/site/HeroSection"
import IdeasSection from "@/components/site/IdeasSection"
import ProcessSection from "@/components/site/ProcessSection"
import SkillsSection from "@/components/site/SkillsSection"
import CredentialsSection from "@/components/site/CredentialsSection"
import ProfilesSection from "@/components/site/ProfilesSection"
import ContactSection from "@/components/site/ContactSection"

export default function Page() {
  return (
    <PageShell>
      <HeroSection />
      <IdeasSection />
      <ProcessSection />
      <SkillsSection />
      <CredentialsSection />
      <ProfilesSection />
      <ContactSection />
    </PageShell>
  )
}
