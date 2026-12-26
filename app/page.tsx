import SmoothScroll from "@/components/ds/SmoothScroll"
import WorkColours from "@/components/ds/WorkColours"
import SiteNav from "@/components/site/SiteNav"
import HeroSection from "@/components/site/HeroSection"
import IdeasSection from "@/components/site/IdeasSection"
import ProcessSection from "@/components/site/ProcessSection"
import SkillsSection from "@/components/site/SkillsSection"
import CredentialsSection from "@/components/site/CredentialsSection"
import ProfilesSection from "@/components/site/ProfilesSection"
import CertificatesSection from "@/components/site/CertificatesSection"
import WorkSection from "@/components/site/WorkSection"
import AboutSection from "@/components/site/AboutSection"
import ContactSection from "@/components/site/ContactSection"
import FooterSection from "@/components/site/FooterSection"

export default function Page() {
  return (
    <>
      <SmoothScroll smoothness={0.085} wheel={0.9} linkDuration={1.6} />
      <div className="bg-layer" aria-hidden="true">
        <WorkColours startDark accent="#FD4701" />
      </div>
      <SiteNav />
      <main>
        <HeroSection />
        <IdeasSection />
        <ProcessSection />
        <SkillsSection />
        <CredentialsSection />
        <ProfilesSection />
        <CertificatesSection />
        <WorkSection />
        <AboutSection />
        <ContactSection />
        <FooterSection />
      </main>
    </>
  )
}
