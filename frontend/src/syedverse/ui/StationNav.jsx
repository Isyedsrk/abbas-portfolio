import { Link } from "react-router-dom";
import { FaBriefcase, FaDownload, FaEnvelope, FaFolderOpen, FaGamepad, FaHome, FaSlidersH, FaThLarge, FaTimes, FaTools, FaUser } from "react-icons/fa";
import { SECTION_IDS } from "../layouts";
import { exitExplore, goHome, openPanel, openSection, startExplore } from "../actions";
import { setState, useStore } from "../store";
import { profile } from "../../data/portfolio";
import BrandLogo from "../../components/BrandLogo";

const ICONS = {
  about: FaUser,
  projects: FaFolderOpen,
  skills: FaTools,
  experience: FaBriefcase,
  contact: FaEnvelope,
};

const LABELS = {
  about: "About",
  projects: "Projects",
  skills: "Skills",
  experience: "Experience",
  contact: "Contact",
};

function activeView(s) {
  if (s.panel && SECTION_IDS.includes(s.panel.type)) return s.panel.type;
  if (s.mode === "explore" && s.world !== "hub") return s.world;
  return "hub";
}

/**
 * Always-visible station menu. Every section is one click away from anywhere, in either mode.
 * On narrow screens the section tabs move to a bottom bar for thumb reach.
 */
export default function StationNav({ has3D, ready3D }) {
  const active = useStore(activeView);
  const mode = useStore((s) => s.mode);
  const ids = SECTION_IDS;

  const hover = (id) => () => setState({ hoveredPortal: id });
  const unhover = () => setState({ hoveredPortal: null });

  const tabs = (
    <>
      <li>
        <button type="button" className={`sv-nav__tab${active === "hub" ? " is-active" : ""}`} aria-current={active === "hub" ? "page" : undefined} onClick={goHome}>
          <FaHome aria-hidden />
          <span>Home</span>
        </button>
      </li>
      {ids.map((id) => {
        const Icon = ICONS[id];
        return (
          <li key={id}>
            <button
              type="button"
              className={`sv-nav__tab${active === id ? " is-active" : ""}`}
              aria-current={active === id ? "page" : undefined}
              onClick={() => openSection(id)}
              onMouseEnter={hover(id)}
              onMouseLeave={unhover}
              onFocus={hover(id)}
              onBlur={unhover}
            >
              <Icon aria-hidden />
              <span>{LABELS[id]}</span>
            </button>
          </li>
        );
      })}
    </>
  );

  return (
    <>
      <header className="sv-nav">
        <button type="button" className="sv-nav__brand" onClick={goHome} aria-label={`${profile.brand} — home`}>
          <BrandLogo className="sv-nav__logo" />
        </button>

        <nav className="sv-nav__sections" aria-label="Portfolio sections">
          <ul>{tabs}</ul>
        </nav>

        <div className="sv-nav__actions">
          <a className="sv-btn sv-btn--small sv-nav__cv" href={profile.cv.url} download={profile.cv.downloadName}>
            <FaDownload aria-hidden /> <span>CV</span>
          </a>
          <Link to="/" className="sv-btn sv-btn--small" title="Classic one-page portfolio">
            <FaThLarge aria-hidden /> <span>2D view</span>
          </Link>
          {has3D ? (
            mode === "explore" ? (
              <button type="button" className="sv-btn sv-btn--small sv-btn--danger sv-nav__explore" onClick={exitExplore}>
                <FaTimes aria-hidden /> <span>Exit exploration</span>
              </button>
            ) : (
              <button type="button" className="sv-btn sv-btn--small sv-nav__explore" onClick={startExplore} disabled={!ready3D} title={ready3D ? "Optional: fly around the station" : "The 3D station is still loading"}>
                <FaGamepad aria-hidden /> <span>Explore 3D</span>
              </button>
            )
          ) : null}
          <button type="button" className="sv-btn sv-btn--small sv-btn--icon" onClick={() => openPanel("settings")} aria-label="Settings">
            <FaSlidersH aria-hidden />
          </button>
        </div>
      </header>

      <nav className="sv-tabbar" aria-label="Portfolio sections (mobile)">
        <ul>{tabs}</ul>
      </nav>
    </>
  );
}
