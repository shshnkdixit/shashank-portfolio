import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PageShell from "@/components/site/PageShell"
import ProjectDetail from "@/components/site/ProjectDetail"
import { projects } from "@/components/site/data"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((p) => p.slug === slug)
  if (!project) return { title: "Project — Shashank Dixit" }
  return {
    title: `${project.name} — Shashank Dixit`,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const index = projects.findIndex((p) => p.slug === slug)
  if (index < 0) notFound()
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  return (
    <PageShell initialDark={false}>
      <ProjectDetail project={project} next={next} />
    </PageShell>
  )
}
