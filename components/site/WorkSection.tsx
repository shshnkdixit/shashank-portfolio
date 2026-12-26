import Link from "next/link"
import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import DotSteps from "./DotSteps"
import ProjectCover from "./ProjectCover"
import { projects } from "./data"

export default function WorkSection() {
  return (
    <section
      id="work-list"
      className="section work-list"
      data-framer-name="Section - Work"
      aria-label="All projects"
    >
      <Tone
        ground="#DDDBD8"
        colour1="#3B9FDC"
        colour2="#F0893B"
        colour3="#F3A7B4"
        strength={0.36}
      />
      <div className="shell">
        <HeadingBlock
          first="Work."
          second="Every project, numbered newest first."
          size="md"
        />

        <ol className="work-rows">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Link className="work-row" href={`/work/${p.slug}`}>
                <span className="work-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="work-thumb">
                  <ProjectCover kind={p.cover} size="thumb" />
                </span>
                <span className="work-info">
                  <span className="work-title">
                    {p.name}
                    <em>{p.tag}</em>
                  </span>
                  <span className="work-desc">{p.summary}</span>
                  <span className="work-chips">
                    {p.chips.map((c) => (
                      <span key={c}>{c}</span>
                    ))}
                  </span>
                </span>
                <span className="work-year">{p.year}</span>
                <span className="work-arrow" aria-hidden="true">
                  <DotSteps cell={5} dot={3.6} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
