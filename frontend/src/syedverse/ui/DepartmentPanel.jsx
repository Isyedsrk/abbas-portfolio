import { useEffect, useRef } from "react";
import ProjectGallery from "../../components/portfolio/ProjectGallery";
import ProjectDetail from "../../components/portfolio/ProjectDetail";
import { AboutContent, ContactCard, ExperienceTimeline, SkillsExplorer } from "../../components/portfolio/Sections";
import { getProject } from "../../data/portfolio";
import { getDepartment } from "../layouts";
import { getHotspot } from "../hotspots";
import { closePanel, goHome, inspectFor, inspectHotspot, openProject, updatePanel } from "../actions";
import { setState, useStore } from "../store";
import { Settings } from "./PauseMenu";

const TITLES = {
  about: "About Me",
  projects: "Projects",
  skills: "Skills & Technologies",
  experience: "Experience",
  contact: "Contact",
  settings: "Settings",
};

function useFocusTrap(ref, active) {
  useEffect(() => {
    if (!active || !ref.current) return undefined;
    const root = ref.current;
    const previouslyFocused = document.activeElement;
    const focusables = () =>
      [...root.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
        (el) => el.offsetParent !== null
      );
    (root.querySelector("[data-autofocus]") ?? focusables()[0])?.focus();

    const onKey = (e) => {
      if (e.key !== "Tab") return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    root.addEventListener("keydown", onKey);
    return () => {
      root.removeEventListener("keydown", onKey);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus?.();
    };
  }, [ref, active]);
}

/** Panel body for a section payload. Docked panels route navigation through the camera. */
function PanelBody({ panel, filter }) {
  const dock = Boolean(panel.dock);
  const returnTo = panel.returnTo ?? null;

  switch (panel.type) {
    case "about":
      return (
        <AboutContent
          tab={panel.tab ?? "profile"}
          onTab={(tab) => {
            if (!(dock && inspectFor("about", tab))) updatePanel({ tab });
          }}
        />
      );
    case "projects": {
      const project = panel.view === "detail" ? getProject(panel.projectId) : null;
      const selectProject = (id) => {
        if (!(dock && inspectFor("projects", id))) openProject(id);
      };
      if (project) {
        const back = returnTo
          ? () => setState({ panel: returnTo })
          : dock
            ? closePanel
            : () => updatePanel({ view: "gallery" });
        return (
          <ProjectDetail
            key={project.id}
            project={project}
            onBack={back}
            backLabel={returnTo ? `Back to ${TITLES[returnTo.type]}` : "Back to all projects"}
          />
        );
      }
      return (
        <ProjectGallery
          filter={filter}
          onFilterChange={(update) => setState((s) => ({ projectFilter: update(s.projectFilter) }))}
          onSelect={selectProject}
        />
      );
    }
    case "skills":
      return (
        <SkillsExplorer
          categoryId={panel.categoryId}
          onCategory={(categoryId) => {
            if (!(dock && inspectFor("skills", categoryId))) updatePanel({ categoryId });
          }}
          onProjectClick={openProject}
        />
      );
    case "experience":
      return (
        <ExperienceTimeline
          focusId={panel.entryId}
          showEducation={false}
          onProjectClick={openProject}
          onEntry={dock ? (id) => inspectFor("experience", id) : undefined}
        />
      );
    case "contact":
      return <ContactCard highlight={panel.channel} />;
    case "settings":
      return <Settings />;
    default:
      return null;
  }
}

/**
 * Detail panel docked beside the 3D view after a hotspot inspection. No backdrop and no focus trap,
 * so the scene stays interactive (other hotspots, drag-look, HUD).
 */
export function DepartmentDetailPanel({ panel, filter, isTouch }) {
  const scrollRef = useRef(null);
  const hotspot = getHotspot(panel.hotspotId);
  const dept = getDepartment(panel.type);
  const color = dept?.color ?? "#22d3ee";
  const key = `${panel.hotspotId}-${panel.view ?? ""}-${panel.projectId ?? ""}`;

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, [key]);

  return (
    <aside className="sv-dock" aria-label={`${hotspot?.title ?? TITLES[panel.type]} details`}>
      <section className="sv-panel sv-panel--dock" style={{ "--dept": color }} key={panel.hotspotId}>
        <header className="sv-panel__header">
          <div>
            <p className="sv-panel__eyebrow">
              {getDepartment(hotspot?.departmentId)?.label ?? TITLES[panel.type]} <span aria-hidden>›</span> Inspecting
            </p>
            <h2 className="sv-panel__title">{hotspot?.title ?? TITLES[panel.type]}</h2>
            {hotspot?.subtitle ? <p className="sv-panel__sub">{hotspot.subtitle}</p> : null}
          </div>
          <div className="sv-panel__headactions">
            <button type="button" className="sv-btn sv-btn--ghost" onClick={closePanel} aria-label="Close details and keep exploring">
              Close ✕{isTouch ? null : <kbd>Esc</kbd>}
            </button>
          </div>
        </header>
        <div className="sv-panel__body" ref={scrollRef}>
          <PanelBody panel={panel} filter={filter} />
        </div>
      </section>
    </aside>
  );
}

export default function DepartmentPanel() {
  const panel = useStore((s) => s.panel);
  const world = useStore((s) => s.world);
  const filter = useStore((s) => s.projectFilter);
  const isTouch = useStore((s) => s.isTouch);
  const ref = useRef(null);
  const scrollRef = useRef(null);
  const modal = Boolean(panel && !panel.dock);
  useFocusTrap(ref, modal);

  const detailId = panel?.type === "projects" && panel.view === "detail" ? panel.projectId : null;
  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, [detailId, panel?.type]);

  if (!panel) return null;
  if (world === "skills" || world === "experience") return null;
  if (panel.dock) return <DepartmentDetailPanel panel={panel} filter={filter} isTouch={isTouch} />;

  const dept = getDepartment(panel.type);
  const color = dept?.color ?? "#22d3ee";

  return (
    <div className="sv-modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && closePanel()}>
      <section
        ref={ref}
        className={`sv-panel${panel.type === "settings" ? " sv-panel--menu" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sv-panel-title"
        style={{ "--dept": color }}
      >
        <header className="sv-panel__header">
          <div>
            <p className="sv-panel__eyebrow">
              <button type="button" className="sv-crumb" onClick={goHome}>
                Home
              </button>{" "}
              <span aria-hidden>›</span> {TITLES[panel.type] ?? "Section"}
            </p>
            <h2 className="sv-panel__title" id="sv-panel-title">
              {TITLES[panel.type] ?? "Section"}
            </h2>
          </div>
          <div className="sv-panel__headactions">
            <button type="button" className="sv-btn sv-btn--ghost" onClick={closePanel} data-autofocus aria-label="Close and return to the station">
              Close ✕{isTouch ? null : <kbd>Esc</kbd>}
            </button>
          </div>
        </header>
        <div className="sv-panel__body" ref={scrollRef}>
          <PanelBody panel={panel} filter={filter} />
        </div>
      </section>
    </div>
  );
}
