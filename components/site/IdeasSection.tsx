import Link from "next/link"
import CardRow from "@/components/ds/CardRow"
import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import ProjectCover from "./ProjectCover"
import { projects } from "./data"

export default function IdeasSection() {
  return (
    <section
      id="work"
      className="section ideas"
      data-framer-name="Section - Ideas"
      aria-label="Selected work"
    >
      <Tone
        ground="#E6E4E1"
        colour1="#5B6FD6"
        colour2="#F0893B"
        colour3="#3B9FDC"
        strength={0.3}
      />
      <div className="shell ideas-head">
        <HeadingBlock
          first="Ideas Into Reality."
          second="Turning innovative ideas into intelligent solutions."
        />
      </div>

      <div className="ideas-row" data-framer-name="Card Row (Don’t change layer name)">
        <div className="ideas-track" data-framer-name="Card Track (Don’t change layer name)">
          {projects.map((p, i) => (
            <Link
              className="project-card"
              key={p.slug}
              href={`/work/${p.slug}`}
              data-card-front={i === 0 ? "1" : "0"}
            >
              <div className="pc-meta">
                <span>{p.tag}</span>
                <span>{p.year}</span>
              </div>
              <div className="pc-cover">
                <ProjectCover kind={p.cover} />
              </div>
              <div className="pc-foot">
                <div className="pc-name">
                  <i style={{ background: p.dot }} />
                  {p.name}
                  <span className="pc-open" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 11 11 5M6 5h5v5" />
                    </svg>
                  </span>
                </div>
                <p className="pc-summary">{p.summary}</p>
                <div className="pc-chips">
                  {p.chips.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <CardRow
        arrows
        count
        desktopCards={2.85}
        tabletCards={2.2}
        phoneCards={1.25}
        bend={1}
        ground="#E6E4E1"
        strength={0.32}
        arrowBar="#FD4701"
        arrowText="#FFFFFF"
        panel="#FFFFFF"
        textColor="#121212"
      />
    </section>
  )
}
