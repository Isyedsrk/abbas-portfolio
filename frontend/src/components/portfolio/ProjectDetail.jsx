import { useState } from "react";
import { FaGithub, FaExternalLinkAlt, FaLock, FaArrowLeft } from "react-icons/fa";
import { ProjectBadges } from "./ProjectGallery";
import "./portfolio-ui.css";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "contribution", label: "My contribution" },
  { id: "stack", label: "Tech stack" },
  { id: "media", label: "Media" },
];

export default function ProjectDetail({ project, onBack, backLabel = "Back to projects" }) {
  const [tab, setTab] = useState("overview");
  if (!project) return null;

  const hasMedia = Boolean(project.thumbnail || project.video);

  return (
    <article className="pf-detail" aria-labelledby={`pf-detail-title-${project.id}`}>
      <div className="pf-detail__top">
        {onBack ? (
          <button type="button" className="pf-btn pf-btn--ghost" onClick={onBack}>
            <FaArrowLeft aria-hidden /> {backLabel}
          </button>
        ) : null}
        <ProjectBadges project={project} />
      </div>

      <header className="pf-detail__header">
        <p className="pf-detail__eyebrow">
          {project.nature}
          {project.year ? ` · ${project.year}` : ""}
          {project.team ? ` · ${project.team}` : ""}
        </p>
        <h2 className="pf-detail__title" id={`pf-detail-title-${project.id}`}>
          {project.title}
        </h2>
        <p className="pf-detail__sub">{project.subtitle}</p>
      </header>

      <div className="pf-detail__actions">
        {project.liveUrl ? (
          <a className="pf-btn pf-btn--primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
            <FaExternalLinkAlt aria-hidden /> Open live demo
          </a>
        ) : null}
        {project.sourceUrl ? (
          <a className="pf-btn" href={project.sourceUrl} target="_blank" rel="noopener noreferrer">
            <FaGithub aria-hidden /> View source
          </a>
        ) : null}
        {project.video ? (
          <button type="button" className="pf-btn" onClick={() => setTab("media")}>
            ▶ Watch demo video
          </button>
        ) : null}
      </div>

      {project.visibilityNote ? (
        <p className={`pf-note${project.confidential ? " pf-note--restricted" : ""}`}>
          {project.confidential ? <FaLock aria-hidden /> : null} {project.visibilityNote}
        </p>
      ) : null}

      <div className="pf-tabs" role="tablist" aria-label="Project details">
        {TABS.filter((t) => t.id !== "media" || hasMedia).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`pf-tab-${project.id}-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`pf-tabpanel-${project.id}`}
            className={`pf-tab${tab === t.id ? " pf-tab--active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="pf-tabpanel" role="tabpanel" id={`pf-tabpanel-${project.id}`} aria-labelledby={`pf-tab-${project.id}-${tab}`}>
        {tab === "overview" ? (
          <>
            <p>{project.description}</p>
            {project.features?.length ? (
              <>
                <h3 className="pf-h3">Features</h3>
                <ul className="pf-list">
                  {project.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </>
            ) : null}
            {project.howItWorks ? (
              <>
                <h3 className="pf-h3">How it works</h3>
                <p>{project.howItWorks}</p>
              </>
            ) : null}
          </>
        ) : null}

        {tab === "contribution" ? (
          project.contribution?.length ? (
            <ul className="pf-list">
              {project.contribution.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : (
            <p className="pf-muted">Contribution details have not been added yet.</p>
          )
        ) : null}

        {tab === "stack" ? (
          <div className="pf-techs pf-techs--lg">
            {project.techs.map((t) => (
              <span key={t} className="pf-tech">
                {t}
              </span>
            ))}
          </div>
        ) : null}

        {tab === "media" ? (
          <div className="pf-media">
            {project.video ? (
              <video src={project.video} controls preload="none" poster={project.thumbnail ?? undefined} className="pf-media__video">
                Your browser does not support the video tag.
              </video>
            ) : null}
            {project.thumbnail ? <img src={project.thumbnail} alt={`${project.title} screenshot`} className="pf-media__img" /> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
