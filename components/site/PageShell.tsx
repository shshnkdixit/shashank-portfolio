import SmoothScroll from "@/components/ds/SmoothScroll"
import WorkColours from "@/components/ds/WorkColours"
import SiteNav from "./SiteNav"
import FooterSection from "./FooterSection"

// Everything every route shares: smooth scrolling, the live halftone
// background, the floating nav pill and the site footer.
export default function PageShell({
  children,
  initialDark = true,
}: {
  children: React.ReactNode
  initialDark?: boolean
}) {
  return (
    <>
      <SmoothScroll smoothness={0.085} wheel={0.9} linkDuration={1.6} />
      <div className="bg-layer" aria-hidden="true">
        <WorkColours startDark={initialDark} accent="#FD4701" />
      </div>
      <SiteNav />
      <main>{children}</main>
      <FooterSection />
    </>
  )
}
