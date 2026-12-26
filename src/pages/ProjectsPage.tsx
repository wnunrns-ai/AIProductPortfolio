import { Link } from "react-router-dom"
import { formatIndex, projects, projectsPage } from "../data/portfolio"
import { usePageTitle } from "./usePageTitle"

export function ProjectsPage() {
  usePageTitle(projectsPage.eyebrow)

  return (
    <div className="page">
      <header className="page-intro">
        <p className="eyebrow">{projectsPage.eyebrow}</p>
        <h1>{projectsPage.title}</h1>
        <p className="lead">{projectsPage.lead}</p>
      </header>
      <div className="project-grid">
        {projects.map((project, index) => (
          <Link key={project.id} className="card project-card" to={`/projects/${project.id}`}>
            <div className="project-top">
              <span className="index">{formatIndex(index)}</span>
              <ul className="tags">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
            <h2>{project.name}</h2>
            <p>{project.summary}</p>
            <span className="text-link">
              {projectsPage.detailLinkLabel} <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
