import { Link } from "react-router-dom"
import { formatIndex, profile, projects } from "../data/portfolio"
import { usePageTitle } from "./usePageTitle"

export function HomePage() {
  usePageTitle("个人主页")

  return (
    <div className="page">
      <section className="hero card">
        <p className="eyebrow">求职作品集</p>
        <h1>{profile.name}</h1>
        <p className="headline">{profile.headline}</p>
        <p className="meta">
          <span>{profile.city}</span>
          <span>{profile.status}</span>
          <span>{profile.education}</span>
        </p>
        {profile.summary.map((paragraph) => (
          <p key={paragraph} className="lead">
            {paragraph}
          </p>
        ))}
        <div className="actions">
          <Link className="button" to="/projects">
            查看项目作品
          </Link>
          <Link className="button button-secondary" to="/interview">
            试试 AI 面试官
          </Link>
          <Link className="button button-ghost" to="/solution">
            企业 AI 赋能方案
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>求职方向</h2>
        </div>
        <div className="card-grid two">
          {profile.directions.map((item) => (
            <article key={item.title} className="card">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>核心能力</h2>
        </div>
        <div className="card-grid three">
          {profile.capabilities.map((item) => (
            <article key={item.name} className="card compact">
              <h3>{item.name}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>代表性成果</h2>
          <p>{profile.highlightsNote}</p>
        </div>
        <div className="card-grid three highlight-grid">
          {profile.highlights.map((item) => (
            <article key={item.label} className="card highlight-card">
              <p className="eyebrow">{item.label}</p>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>项目一览</h2>
          <Link to="/projects">全部项目</Link>
        </div>
        <div className="stack">
          {projects.map((project, index) => (
            <Link key={project.id} className="card link-card" to={`/projects/${project.id}`}>
              <p className="index">{formatIndex(index)}</p>
              <div>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
              </div>
              <span className="card-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="contact" className="section contact-section">
        <div className="contact-card card">
          <div>
            <p className="eyebrow">联系我</p>
            <h2>期待与你进一步交流</h2>
            <p>欢迎通过电话或邮件联系我，沟通岗位与项目细节。</p>
          </div>
          <div className="contact-links">
            <a className="button" href={`tel:${profile.contact.phone}`}>
              {profile.contact.phone}
            </a>
            <a className="button button-secondary" href={`mailto:${profile.contact.email}`}>
              {profile.contact.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
