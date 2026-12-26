import ServicesPanel from "@/components/ds/ServicesPanel"
import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import { processSteps } from "./data"

export default function ProcessSection() {
  return (
    <section
      id="process"
      className="section process"
      data-framer-name="Section - Process"
      aria-label="How I work"
    >
      <Tone
        ground="#DBDAD7"
        colour1="#F0893B"
        colour2="#3B9FDC"
        colour3="#F3A7B4"
        strength={0.44}
      />
      <div className="shell">
        <HeadingBlock
          first="From concept to creation."
          second="Five steps. One complete vision."
        />
      </div>
      <ServicesPanel
        layout="Side"
        label="What we done"
        included="What’s included"
        textColor="#121212"
        panelColor="#FFFFFF"
        iconColor="#FFFFFF"
        screens={1}
        services={processSteps}
        font={{ fontFamily: '"Inter", sans-serif' }}
      />
    </section>
  )
}
