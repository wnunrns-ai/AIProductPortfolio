import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { formatIndex, pcbSolution } from "../data/portfolio"
import { usePageTitle } from "./usePageTitle"

export function SolutionPage() {
  usePageTitle(pcbSolution.title)
  const [activeStage, setActiveStage] = useState(pcbSolution.stages[0]?.id ?? "")

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveStage(entry.target.id)
          }
        }
      },
      { rootMargin: "-120px 0px -65% 0px", threshold: 0 },
    )
    for (const stage of pcbSolution.stages) {
      const element = document.getElementById(stage.id)
      if (element) {
        observer.observe(element)
      }
    }
    return () => observer.disconnect()
  }, [])

  return (
    <div className="page">
      <header className="page-intro">
        <p className="eyebrow">{pcbSolution.industry}</p>
        <h1>{pcbSolution.title}</h1>
        <p className="lead">{pcbSolution.summary}</p>
      </header>

      <nav className="stage-nav" aria-label="业务环节">
        {pcbSolution.stages.map((stage, index) => (
          <a
            key={stage.id}
            href={`#${stage.id}`}
            className={activeStage === stage.id ? "active" : undefined}
            aria-current={activeStage === stage.id ? "location" : undefined}
            onClick={() => setActiveStage(stage.id)}
          >
            <span className="index">{formatIndex(index)}</span>
            {stage.name}
          </a>
        ))}
      </nav>

      <section className="section">
        <div className="section-head">
          <h2>{pcbSolution.approachTitle}</h2>
        </div>
        <div className="card-grid two">
          {pcbSolution.approach.map((item, index) => (
            <article key={item} className="card row-card">
              <p className="index">{formatIndex(index)}</p>
              <p>{item}</p>
            </article>
          ))}
        </div>
      </section>

      {pcbSolution.stages.map((stage, index) => (
        <section key={stage.id} id={stage.id} className="section stage">
          <div className="section-head">
            <div>
              <h2>
                <span className="index">{formatIndex(index)}</span>
                {stage.name}
              </h2>
              <p>{stage.goal}</p>
            </div>
          </div>
          <article className="card">
            <h3>{pcbSolution.processLabel}</h3>
            <ol className="process">
              {stage.process.map((step, stepIndex) => (
                <li key={step}>
                  <span>{formatIndex(stepIndex)}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="scene-list">
              {stage.scenes.map((scene) => (
                <article key={scene.name} className="scene">
                  <h3>{scene.name}</h3>
                  <p>
                    <strong>{pcbSolution.flowLabel}</strong>
                    {scene.flow}
                  </p>
                  <p>
                    <strong>{pcbSolution.valueLabel}</strong>
                    {scene.value}
                  </p>
                </article>
              ))}
            </div>
          </article>
        </section>
      ))}

      <section className="section">
        <div className="section-head">
          <h2>{pcbSolution.pilotsTitle}</h2>
          <p>{pcbSolution.pilotsLead}</p>
        </div>
        <div className="card-grid two">
          {pcbSolution.pilots.map((pilot) => (
            <article key={pilot.stage} className="card compact">
              <p className="eyebrow">{pilot.stage}</p>
              <h3>{pilot.firstScene}</h3>
              <p>{pilot.signal}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{pcbSolution.boundariesTitle}</h2>
        </div>
        <article className="card">
          <ul className="plain-list">
            {pcbSolution.boundaries.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="section cta-banner card">
        <p>想把这套方案讲成面试回答？可以到演示面试官里点选对应问题。</p>
        <Link className="button" to="/interview">
          {pcbSolution.interviewCta}
        </Link>
      </section>
    </div>
  )
}
