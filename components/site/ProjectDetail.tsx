import Link from "next/link"
import Tone from "@/components/ds/Tone"
import DotSteps from "./DotSteps"
import ProjectCover from "./ProjectCover"
import type { Project, ProjectCoverKind } from "./data"

const TONES: Record<ProjectCoverKind, [string, string, string]> = {
  fonetrace: ["#3B9FDC", "#F0893B", "#F3A7B4"],
  localbiz: ["#F0893B", "#F3D24A", "#5B6FD6"],
  locally: ["#F3A7B4", "#8A6CD8", "#3B9FDC"],
  ghostwire: ["#FD4701", "#F0893B", "#3B9FDC"],
}

export default function ProjectDetail({
  project,
  next,
}: {
  project: Project
  next: Project
}) {
  const [c1, c2, c3] = TONES[project.cover]

  return (
    <article className="pd" aria-label={`${project.name} — project details`}>
      <Tone ground="#DBDAD7" colour1={c1} colour2={c2} colour3={c3} strength={0.44} />
      <div className="shell">
        <div className="pd-top">
          <Link className="pd-back" href="/work">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
            All work
          </Link>
          <div className="pd-meta">
            <span className="pd-pill">{project.tag}</span>
            <span className="pd-pill">{project.year}</span>
            <span className="pd-pill pd-status">
              <i style={{ background: project.dot }} aria-hidden="true" />
              {project.status}
            </span>
          </div>
        </div>

        <h1 className="pd-title">{project.name}</h1>
        <p className="pd-lede">{project.summary}</p>

        <figure className="pd-cover">
          <ProjectCover kind={project.cover} size="hero" />
        </figure>

        <div className="pd-grid">
          <div className="pd-copy">
            <span className="pd-label">Overview</span>
            <p>{project.overview}</p>
            <span className="pd-label pd-label-next">The idea</span>
            <p>{project.idea}</p>
          </div>
          <dl className="pd-facts">
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>
                <span className="pd-stack">
                  {project.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </span>
              </dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{project.status}</dd>
            </div>
          </dl>
        </div>

        <section className="pd-high" aria-label="What’s inside">
          <span className="pd-label">What’s inside</span>
          <ul className="pd-high-grid">
            {project.highlights.map((h) => (
              <li key={h.title}>
                <i style={{ background: project.dot }} aria-hidden="true" />
                <h2>{h.title}</h2>
                <p>{h.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="pd-next-row">
          <Link className="pd-next" href={`/work/${next.slug}`}>
            <span className="pd-next-label">Next project</span>
            <span className="pd-next-name">
              {next.name}
              <em>
                {next.tag} · {next.year}
              </em>
            </span>
            <span className="pd-next-arrow" aria-hidden="true">
              <DotSteps cell={5} dot={3.6} />
            </span>
          </Link>
          <Link className="pill-btn accent pd-cta" href="/contact">
            <span className="cap">
              <DotSteps cell={4} dot={3} />
            </span>
            Start a project
          </Link>
        </div>
      </div>
    </article>
  )
}
