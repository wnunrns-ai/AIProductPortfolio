import { Link, useParams } from "react-router-dom"
import { getProject, projects, projectsPage } from "../data/portfolio"
import { usePageTitle } from "./usePageTitle"

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const project = getProject(projectId)
  usePageTitle(project?.name ?? "未找到项目")

  if (!project) {
    return (
      <div className="page">
        <header className="page-intro">
          <h1>{projectsPage.notFoundTitle}</h1>
          <p className="lead">{projectsPage.notFoundLead}</p>
          <div className="actions">
            <Link className="button" to="/projects">
              {projectsPage.backLabel}
            </Link>
          </div>
        </header>
      </div>
    )
  }

  const currentIndex = projects.findIndex((item) => item.id === project.id)
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : undefined
  const nextProject = currentIndex < projects.length - 1 ? projects[currentIndex + 1] : undefined

  const sections = [
    { id: "background", title: "项目背景", paragraphs: [project.background], items: [] as string[] },
    { id: "pains", title: "用户痛点", paragraphs: [], items: project.pains },
    { id: "solution", title: "解决方案", paragraphs: [], items: project.solution },
    { id: "responsibilities", title: "个人职责", paragraphs: [], items: project.responsibilities },
    { id: "outcomes", title: "项目成果", paragraphs: [], items: project.outcomes },
  ]

  return (
    <div className="page">
      <Link className="back-link" to="/projects">
        ← {projectsPage.backLabel}
      </Link>
      <header className="page-intro">
        <ul className="tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <h1>{project.name}</h1>
        <p className="lead">{project.summary}</p>
      </header>

      <nav className="subnav" aria-label={projectsPage.sectionNavLabel}>
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {section.title}
          </a>
        ))}
      </nav>

      {sections.map((section) => (
        <section key={section.id} id={section.id} className="section detail-section">
          <div className="section-head">
            <h2>{section.title}</h2>
          </div>
          <article className="card">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.items.length > 0 && (
              <ul className="plain-list">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </article>
        </section>
      ))}

      <nav className="pager" aria-label="项目切换">
        {prevProject && (
          <Link className="card link-card pager-card" to={`/projects/${prevProject.id}`}>
            <span className="pager-label">← {projectsPage.prevLabel}</span>
            <strong>{prevProject.name}</strong>
          </Link>
        )}
        {nextProject && (
          <Link className="card link-card pager-card pager-next" to={`/projects/${nextProject.id}`}>
            <span className="pager-label">{projectsPage.nextLabel} →</span>
            <strong>{nextProject.name}</strong>
          </Link>
        )}
      </nav>
    </div>
  )
}
