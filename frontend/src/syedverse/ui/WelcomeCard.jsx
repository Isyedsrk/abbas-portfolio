import { useState } from "react";
import { Link } from "react-router-dom";
import { FaBriefcase, FaChevronDown, FaChevronUp, FaDownload, FaEnvelope, FaFolderOpen, FaGamepad } from "react-icons/fa";
import { openSection, startExplore } from "../actions";
import { useStore } from "../store";
import { profile } from "../../data/portfolio";

/** Status of the optional 3D layer, shown inline instead of a blocking loading screen. */
function SceneStatus({ status }) {
  if (status.kind === "unavailable") {
    return <p className="sv-welcome__status is-warn">3D view isn&apos;t supported in this browser — every section still opens from the menu.</p>;
  }
  if (status.kind === "error") {
    return (
      <p className="sv-welcome__status is-warn" role="alert">
        3D view couldn&apos;t start ({status.message}). Everything else works.{" "}
        <button type="button" className="sv-linkbtn" onClick={status.onRetry}>
          Try again
        </button>
      </p>
    );
  }
  if (status.kind === "loading") {
    return (
      <p className="sv-welcome__status" aria-live="polite">
        <span className="sv-welcome__bar" aria-hidden>
          <span style={{ width: `${status.progress}%` }} />
        </span>
        Loading 3D station… you can already use the menu.
      </p>
    );
  }
  return <p className="sv-welcome__status">Select a department to open it.</p>;
}

export default function WelcomeCard({ status, canExplore }) {
  const isTouch = useStore((s) => s.isTouch);
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <>
        <p className="sv-hub-prompt">Select a department</p>
        <button type="button" className="sv-welcome-pill" onClick={() => setCollapsed(false)}>
          <FaChevronUp aria-hidden /> {profile.name} · show intro
        </button>
      </>
    );
  }

  return (
    <section className="sv-welcome" aria-labelledby="sv-welcome-title">
      <button type="button" className="sv-welcome__collapse" onClick={() => setCollapsed(true)} aria-label="Minimise intro to see the station">
        <FaChevronDown aria-hidden />
      </button>
      <p className="sv-welcome__eyebrow">Interactive developer portfolio</p>
      <h1 className="sv-welcome__title" id="sv-welcome-title">
        {profile.name}
      </h1>
      <p className="sv-welcome__sub">
        {profile.headline} · {profile.location}
      </p>

      <div className="sv-welcome__actions">
        <button type="button" className="sv-btn sv-btn--primary" onClick={() => openSection("projects")}>
          <FaFolderOpen aria-hidden /> View projects
        </button>
        <button type="button" className="sv-btn" onClick={() => openSection("experience")}>
          <FaBriefcase aria-hidden /> Experience
        </button>
        <a className="sv-btn" href={profile.cv.url} download={profile.cv.downloadName}>
          <FaDownload aria-hidden /> Download CV
        </a>
        <button type="button" className="sv-btn" onClick={() => openSection("contact")}>
          <FaEnvelope aria-hidden /> Contact me
        </button>
      </div>

      <SceneStatus status={status} />

      <p className="sv-welcome__more">
        {canExplore ? (
          <>
            <button type="button" className="sv-linkbtn" onClick={startExplore} disabled={status.kind !== "ready"}>
              <FaGamepad aria-hidden /> Explore the 3D world
            </button>{" "}
            <span className="sv-welcome__muted">(optional{isTouch ? " · joystick" : " · keyboard & mouse"})</span>
            <span className="sv-welcome__sep" aria-hidden>
              ·
            </span>
          </>
        ) : null}
        <Link to="/" className="sv-linkbtn">
          Classic 2D portfolio
        </Link>
      </p>
    </section>
  );
}
