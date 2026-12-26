import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import { skills } from "./data"

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="section skills"
      data-framer-name="Section - Skills"
      aria-label="Skills"
    >
      <Tone
        ground="#0B0B0B"
        colour1="#F0893B"
        colour2="#3B9FDC"
        colour3="#F3A7B4"
        strength={0.2}
        dark
      />
      <div className="shell">
        <HeadingBlock
          tone="dark"
          first="Skills That Define Me."
          second="Foundation of professional growth."
        />

        <ol className="timeline">
          {skills.map((s, i) => (
            <li key={s.n} className={`tl-item ${i % 2 === 0 ? "is-left" : "is-right"}`}>
              <span className="tl-node" aria-hidden="true" />
              <div className="tl-card">
                <span className="tl-n">{s.n}</span>
                <h3 className="tl-title">{s.title}</h3>
                <p className="tl-text">{s.text}</p>
                <div className="tl-tags">
                  {s.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
