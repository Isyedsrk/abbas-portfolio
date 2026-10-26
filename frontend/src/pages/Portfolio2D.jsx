import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaCube } from "react-icons/fa";
import BrandLogo from "../components/BrandLogo";
import ProjectGallery from "../components/portfolio/ProjectGallery";
import ProjectDetail from "../components/portfolio/ProjectDetail";
import { ContactCard, EducationList, ExperienceTimeline, ProfileLinks, SkillsExplorer } from "../components/portfolio/Sections";
import { EMPTY_PROJECT_FILTER, getProject, profile } from "../data/portfolio";
import "./portfolio2d.css";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

const SCROLL_KEY = "p2d-scroll-y";

export function remember2DScroll() {
  try {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  } catch {
    /* storage unavailable */
  }
}

function restore2DScroll() {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (raw == null) return;
    const y = Number(raw);
    if (Number.isFinite(y)) window.requestAnimationFrame(() => window.scrollTo(0, y));
  } catch {
    /* storage unavailable */
  }
}

function ProjectModal({ project, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.querySelector("button")?.focus();
    const onKey = (e) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      if (prev instanceof HTMLElement) prev.focus();
    };
  }, []);

  return (
    <div className="p2d-modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="p2d-modal__panel" role="dialog" aria-modal="true" aria-label={project.title} ref={ref}>
        <ProjectDetail project={project} onBack={onClose} backLabel="Close" />
      </div>
    </div>
  );
}

export default function Portfolio2D() {
  const [filter, setFilter] = useState(EMPTY_PROJECT_FILTER);
  const [navOpen, setNavOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const selected = getProject(params.get("project"));

  useEffect(() => {
    document.title = "SYDEV — Syed Bakhtawar Abbas";
    restore2DScroll();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) setNavOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const openProject = (id) => setParams({ project: String(id) }, { replace: false });
  const closeProject = () => setParams({}, { replace: false });

  return (
    <div className="p2d">
      <nav className={`p2d-nav${navOpen ? " is-open" : ""}`} aria-label="Portfolio sections">
        <div className="container col-xxl-10 px-3 d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <BrandLogo to="/" className="p2d-nav__logo" />
          <button
            type="button"
            className="p2d-nav__burger"
            aria-label={navOpen ? "Close menu" : "Open menu"}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <ul className="p2d-nav__list">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setNavOpen(false)}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <header className="p2d-hero" id="top">
        <div className="container col-xxl-10 px-3">
          <div className="p2d-hero__grid">
            <div>
              <h1 className="p2d-hero__name">{profile.name}</h1>
              <p className="p2d-hero__headline">{profile.headline}</p>
              <p className="p2d-hero__summary">{profile.summary}</p>
              <div className="ps-links">
                <Link to="/explore" className="pf-btn pf-btn--primary" onClick={remember2DScroll}>
                  <FaCube aria-hidden /> Explore 3D World
                </Link>
              </div>
            </div>
            <img className="p2d-hero__photo" src={profile.photo} alt={profile.name} width="320" height="320" />
          </div>
        </div>
      </header>

      <main>
        <section className="p2d-section" id="about" aria-labelledby="about-title">
          <div className="container col-xxl-10 px-3">
            <h2 className="p2d-title" id="about-title">
              About
            </h2>
            <div className="p2d-about">
              <div>
                <p className="p2d-text">{profile.intro}</p>
                <h3 className="pf-h3">Looking for opportunities in</h3>
                <div className="pf-techs pf-techs--lg">
                  {profile.interests.map((i) => (
                    <span key={i} className="pf-tech">
                      {i}
                    </span>
                  ))}
                </div>
                <ProfileLinks />
              </div>
              <div>
                <h3 className="pf-h3">Education</h3>
                <EducationList />
              </div>
            </div>
          </div>
        </section>

        <section className="p2d-section" id="skills" aria-labelledby="skills-title">
          <div className="container col-xxl-10 px-3">
            <h2 className="p2d-title" id="skills-title">
              Skills &amp; technologies
            </h2>
            <p className="p2d-lead">Select a category, then a technology to see where I&apos;ve used it.</p>
            <SkillsExplorer onProjectClick={openProject} />
          </div>
        </section>

        <section className="p2d-section" id="projects" aria-labelledby="projects-title">
          <div className="container col-xxl-10 px-3">
            <h2 className="p2d-title" id="projects-title">
              Projects
            </h2>
            <p className="p2d-lead">Personal and professional work. Office projects only show what I&apos;m allowed to share.</p>
            <ProjectGallery filter={filter} onFilterChange={setFilter} onSelect={openProject} />
          </div>
        </section>

        <section className="p2d-section" id="experience" aria-labelledby="experience-title">
          <div className="container col-xxl-10 px-3">
            <h2 className="p2d-title" id="experience-title">
              Experience
            </h2>
            <ExperienceTimeline onProjectClick={openProject} showEducation={false} />
          </div>
        </section>

        <section className="p2d-section" id="contact" aria-labelledby="contact-title">
          <div className="container col-xxl-10 px-3">
            <h2 className="p2d-title" id="contact-title">
              Contact
            </h2>
            <ContactCard />
          </div>
        </section>
      </main>

      {selected ? <ProjectModal project={selected} onClose={closeProject} /> : null}
    </div>
  );
}
