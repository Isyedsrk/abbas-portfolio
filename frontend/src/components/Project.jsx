import { projects } from "../data/portfolio";
import "./portfolio/portfolio-ui.css";
import {
  FaGithub,
  FaLinkedin,
  FaExternalLinkAlt,
  FaPlay,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useMemo } from "react";
import ProjectAiAssistantModal from "./ProjectAiAssistantModal";

const projectTag = (p) =>
  `#${p.type === "office" ? "Office" : "Personal"} · ${p.isLive ? "Live" : "Non-Live"}`;

const Project = () => {
  const navigate = useNavigate();

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => (a.order ?? a.id) - (b.order ?? b.id)),
    []
  );

  const handleViewClick = (url) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleGlimpseClick = (project) => {
    if (project.liveUrl) {
      window.open(project.liveUrl, "_blank", "noopener,noreferrer");
    } else if (project.video) {
      navigate(`/project-video/${project.id}`);
    }
  };

  return (
    <>
      <ProjectAiAssistantModal />
      <main className="projects-page-main">
        <section className="py-5 text-center container">
          <div className="row py-lg-4">
            <div className="col-lg-7 col-md-9 mx-auto my-2">
              <h1 className="fw-light projects-page-title">Projects</h1>
              <p className="lead projects-page-lead">
                Standout builds from full-stack web and e-commerce to AR, games,
                and mobile — each card is a snapshot of the stack, scope, and
                outcome.
              </p>
              <p className="d-flex justify-content-center gap-3 flex-wrap mb-0">
                <a
                  href="https://github.com/Isyedsrk"
                  className="btn btn-github"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                >
                  <FaGithub style={{ color: "#00d4ff" }} />
                </a>
                <a
                  href="https://www.linkedin.com/in/syed-bakhtawar-abbas-2a17441a6/"
                  className="btn btn-linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin style={{ color: "#0a66c2" }} />
                </a>
              </p>
            </div>
          </div>
        </section>

        <div className="projects-list-section">
          <div className="container pb-5">
            {sortedProjects.map((project) => (
              <article
                key={project.id}
                className="project-list-card"
              >
                <div className="row g-0 align-items-stretch">
                  <div className="col-12 col-lg-7 project-list-card__body order-2 order-lg-1">
                    <h2 className="project-list-card__title">{project.title}</h2>
                    <p className="project-list-card__role">{project.role}</p>
                    <p className="project-list-card__desc">{project.description}</p>
                    <p className="project-list-card__tag">{projectTag(project)}</p>
                    <div className="project-list-card__techs" aria-label="Tech stack">
                      {project.techs.map((t) => (
                        <span key={t} className="project-tech-pill">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="project-list-card__actions">
                      {project.sourceUrl && (
                        <button
                          type="button"
                          className="btn project-list-card__btn-icon"
                          onClick={() => handleViewClick(project.sourceUrl)}
                          aria-label="View source on GitHub"
                          title="GitHub"
                        >
                          <FaGithub aria-hidden />
                        </button>
                      )}
                      {(project.liveUrl || project.video) && (
                        <button
                          type="button"
                          className="btn project-list-card__btn-icon"
                          onClick={() => handleGlimpseClick(project)}
                          aria-label={
                            project.liveUrl
                              ? "Open live site"
                              : "Watch demo video"
                          }
                          title={
                            project.liveUrl ? "Live site" : "Demo video"
                          }
                        >
                          {project.liveUrl ? (
                            <FaExternalLinkAlt aria-hidden />
                          ) : (
                            <FaPlay aria-hidden />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="col-12 col-lg-5 project-list-card__media order-1 order-lg-2 h-lg-100">
                    <div className="project-list-card__frame">
                      {project.thumbnail ? (
                        <img
                          src={project.thumbnail}
                          alt=""
                          className="project-list-card__img"
                        />
                      ) : (
                        <div className="pf-card__placeholder" style={{ position: "absolute", inset: 0 }}>
                          {project.confidential && !project.liveUrl
                            ? "Confidential — no screenshots"
                            : "No screenshot available"}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <style>{`
        .projects-page-main {
          min-height: 60vh;
        }

        .projects-page-title {
          color: #00d4ff !important;
          letter-spacing: 0.02em;
        }

        .projects-page-lead {
          color: rgba(232, 238, 245, 0.72) !important;
          max-width: 42rem;
          margin-left: auto;
          margin-right: auto;
        }

        .project-list-card {
          background: linear-gradient(145deg, #151b22 0%, #121820 100%);
          border: 1px solid rgba(0, 212, 255, 0.18);
          border-radius: 14px;
          box-shadow:
            0 18px 48px rgba(0, 0, 0, 0.45),
            0 0 0 1px rgba(0, 0, 0, 0.35);
          margin-bottom: 1.75rem;
          overflow: hidden;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .project-list-card:hover {
          border-color: rgba(0, 212, 255, 0.32);
          box-shadow:
            0 22px 56px rgba(0, 0, 0, 0.5),
            0 0 0 1px rgba(0, 212, 255, 0.1);
        }

        .project-list-card__body {
          padding: 1.75rem 1.75rem 1.85rem;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
        }

        @media (min-width: 992px) {
          .project-list-card__body {
            padding: 2rem 2.25rem 2rem 2.5rem;
          }
        }

        .project-list-card__title {
          font-size: clamp(1.25rem, 2.2vw, 1.65rem);
          font-weight: 700;
          color: #f4f7fb;
          margin: 0 0 0.5rem;
          line-height: 1.25;
        }

        .project-list-card__role {
          font-size: 0.72rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(180, 200, 215, 0.65);
          margin: 0 0 1rem;
        }

        .project-list-card__desc {
          font-size: 0.95rem;
          line-height: 1.55;
          color: rgba(220, 228, 236, 0.82);
          margin: 0 0 1rem;
          max-width: 38rem;
        }

        .project-list-card__tag {
          font-size: 0.85rem;
          color: rgba(0, 212, 255, 0.75);
          margin: 0 0 1.1rem;
          font-weight: 500;
        }

        .project-list-card__techs {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
          margin-bottom: 1.35rem;
        }

        .project-tech-pill {
          font-size: 0.72rem;
          padding: 0.28rem 0.65rem;
          border-radius: 999px;
          background: rgba(0, 212, 255, 0.1);
          border: 1px solid rgba(0, 212, 255, 0.22);
          color: rgba(200, 235, 248, 0.95);
        }

        .project-list-card__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
          margin-top: auto;
        }

        .project-list-card__btn-icon {
          width: 2.125rem;
          height: 2.125rem;
          padding: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          font-size: 0.88rem;
          line-height: 1;
          flex-shrink: 0;
          background: rgba(0, 212, 255, 0.1);
          border: 1px solid rgba(0, 212, 255, 0.22);
          color: rgba(200, 235, 248, 0.95);
        }

        .project-list-card__btn-icon:hover {
          background: rgba(0, 212, 255, 0.16);
          color: #7aebff;
          border-color: rgba(0, 212, 255, 0.4);
        }

        .project-list-card__media {
          padding: 0;
          display: flex;
          flex-direction: column;
          background: rgba(0, 0, 0, 0.22);
          border-bottom: 1px solid rgba(0, 212, 255, 0.1);
        }

        @media (min-width: 992px) {
          .project-list-card__media {
            height: 100%;
            justify-content: center;
            border-bottom: none;
            border-left: 1px solid rgba(0, 212, 255, 0.1);
          }
        }

        .project-list-card__frame {
          width: 100%;
          position: relative;
          overflow: hidden;
          background: #0a0c0e;
          aspect-ratio: 16 / 10;
          border-radius: 0;
          box-shadow: none;
          flex: 0 0 auto;
        }

        @media (min-width: 992px) {
          .project-list-card__frame {
            border-radius: 0 14px 14px 0;
          }
        }

        .project-list-card__img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          object-fit: contain;
          object-position: center;
        }
      `}</style>
    </>
  );
};

export default Project;
