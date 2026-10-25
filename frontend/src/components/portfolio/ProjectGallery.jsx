import { useMemo } from "react";
import {
  PROJECT_FILTERS,
  applyProjectFilterChip,
  filterProjects,
  isFilterChipActive,
} from "../../data/portfolio";
import "./portfolio-ui.css";

export function ProjectBadges({ project }) {
  return (
    <div className="pf-badges">
      <span className={`pf-badge pf-badge--${project.type}`}>{project.type === "office" ? "Office" : "Personal"}</span>
      <span className={`pf-badge ${project.isLive ? "pf-badge--live" : "pf-badge--nonlive"}`}>
        {project.isLive ? "● Live" : "Non-Live"}
      </span>
      {project.confidential ? <span className="pf-badge pf-badge--restricted">Restricted</span> : null}
    </div>
  );
}

/**
 * Filterable project grid. Controlled: the parent owns `filter` so it survives opening a detail view.
 */
export default function ProjectGallery({ filter, onFilterChange, onSelect, headingId }) {
  const list = useMemo(() => filterProjects(filter), [filter]);

  return (
    <div className="pf-gallery">
      <div className="pf-gallery__toolbar">
        <div className="pf-chips" role="group" aria-label="Filter projects">
          {PROJECT_FILTERS.map((f) => {
            const active = isFilterChipActive(filter, f.id);
            return (
              <button
                key={f.id}
                type="button"
                className={`pf-chip${active ? " pf-chip--active" : ""}`}
                aria-pressed={active}
                onClick={() => onFilterChange((prev) => applyProjectFilterChip(prev, f.id))}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <label className="pf-search">
          <span className="visually-hidden">Search projects</span>
          <input
            type="search"
            placeholder="Search projects or tech…"
            value={filter.query}
            onChange={(e) => {
              const query = e.target.value;
              onFilterChange((prev) => ({ ...prev, query }));
            }}
          />
        </label>
      </div>
      <p className="pf-gallery__hint" aria-live="polite" id={headingId}>
        {list.length} project{list.length === 1 ? "" : "s"}
        {filter.type || filter.status ? " · type and status filters combine (e.g. Office + Live)" : ""}
      </p>

      {list.length === 0 ? (
        <div className="pf-empty">No projects match these filters.</div>
      ) : (
        <ul className="pf-grid">
          {list.map((p) => (
            <li key={p.id}>
              <button type="button" className="pf-card" onClick={() => onSelect(p.id)}>
                <div className="pf-card__media">
                  {p.thumbnail ? (
                    <img src={p.thumbnail} alt="" loading="lazy" />
                  ) : (
                    <div className="pf-card__placeholder">
                      {p.confidential && !p.liveUrl ? "Confidential — no screenshots" : "No screenshot available"}
                    </div>
                  )}
                </div>
                <div className="pf-card__body">
                  <ProjectBadges project={p} />
                  <h3 className="pf-card__title">{p.title}</h3>
                  <p className="pf-card__sub">{p.subtitle}</p>
                  <p className="pf-card__desc">{p.description}</p>
                  <div className="pf-techs">
                    {p.techs.slice(0, 4).map((t) => (
                      <span key={t} className="pf-tech">
                        {t}
                      </span>
                    ))}
                    {p.techs.length > 4 ? <span className="pf-tech pf-tech--more">+{p.techs.length - 4}</span> : null}
                  </div>
                  <span className="pf-card__cta">View details →</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
