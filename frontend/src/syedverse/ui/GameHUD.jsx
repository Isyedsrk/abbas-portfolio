import { useEffect, useState } from "react";
import { HUB_DEPARTMENTS, PORTAL_COLORS, getDepartment } from "../layouts";
import { enterPortal, exitExplore, goBackView, goHome, setPaused, triggerFocused } from "../actions";
import { isGameplayActive, updateSettings, useStore } from "../store";
import useMobileInspect from "../useMobileInspect";
import BrandLogo from "../../components/BrandLogo";

/** Phone hub hint: one line, then it leaves so the department row stays clear. */
function usePhoneRingHint(active) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!active) {
      setVisible(false);
      return undefined;
    }
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), 3000);
    return () => window.clearTimeout(id);
  }, [active]);
  return visible;
}

const CONTROLS = [
  { keys: ["Drag"], alt: "or scroll to zoom", action: "Orbit / look", essential: true },
  { keys: ["Click"], alt: "a portal or cyan marker", action: "Inspect", essential: true },
  { keys: ["W", "A", "S", "D"], alt: "optional", action: "Walk" },
  { keys: ["B"], action: "Previous view" },
  { keys: ["H"], action: "Return to hub" },
  { keys: ["Esc"], action: "Close / pause", essential: true },
];

export function ControlsList({ compact = false }) {
  return (
    <ul className={`sv-controls__list${compact ? " is-compact" : ""}`}>
      {CONTROLS.filter((c) => !compact || c.essential).map((c) => (
        <li key={c.action}>
          <span className="sv-controls__keys">
            {c.keys.map((k) => (
              <kbd key={k}>{k}</kbd>
            ))}
          </span>
          <span className="sv-controls__action">
            {c.action}
            {!compact && c.alt ? <small> ({c.alt})</small> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Compact 3D-only chrome. The 2D portfolio navbar is not rendered in this mode. */
export default function GameHUD() {
  const world = useStore((s) => s.world);
  const focused = useStore((s) => s.focused);
  const hoveredPortal = useStore((s) => s.hoveredPortal);
  const locked = useStore((s) => s.pointerLocked);
  const showControls = useStore((s) => s.settings.showControls);
  const isTouch = useStore((s) => s.isTouch);
  const transitioning = useStore((s) => s.transitioning);
  const viewDepth = useStore((s) => s.viewDepth);
  const cameraBusy = useStore((s) => s.cameraBusy);
  const mobile = useMobileInspect();
  const showRingHint = usePhoneRingHint(mobile && world === "hub" && !cameraBusy);
  const active = useStore((s) => isGameplayActive(s));
  const inDepartment = world !== "hub";
  const dept = getDepartment(world);
  const locColor = dept?.color ?? "#22d3ee";
  const prompt = world !== "hub" && focused && active ? focused : null;

  return (
    <div className="sv-hud" aria-label="3D exploration controls">
      <div className="sv-hud__tl">
        <button type="button" className="sv-hud__brand" onClick={goHome} aria-label="SYDEV — return to hub">
          <BrandLogo className="sv-hud__logo" />
        </button>
        {inDepartment ? (
          <div className="sv-location" style={{ "--c": locColor }}>
            <span className="sv-location__dot" />
            <span>
              <small>Department</small>
              {dept?.label}
            </span>
          </div>
        ) : null}
        <div className="sv-hud__buttons sv-hud__buttons--left">
          {!inDepartment ? (
            <button type="button" className="sv-btn sv-btn--small sv-btn--danger" onClick={exitExplore}>
              Return to 2D Portfolio
            </button>
          ) : null}
          {inDepartment ? (
            <button type="button" className="sv-btn sv-btn--small" onClick={goHome}>
              Hub
            </button>
          ) : null}
          {viewDepth > 0 ? (
            <button type="button" className="sv-btn sv-btn--small" onClick={goBackView} disabled={cameraBusy}>
              ← Back
            </button>
          ) : null}
        </div>
      </div>

      <div className="sv-hud__tr">
        <div className="sv-hud__buttons">
          <button type="button" className="sv-btn sv-btn--small" onClick={() => setPaused(true)}>
            Pause
          </button>
        </div>
      </div>

      {showControls && !isTouch && !mobile ? (
        <div className="sv-hud__bl sv-controls">
          <div className="sv-controls__head">
            <p className="sv-controls__title">Explore controls</p>
            <button type="button" className="sv-controls__hide" onClick={() => updateSettings({ showControls: false })} aria-label="Hide controls guide">
              Hide
            </button>
          </div>
          <ControlsList compact />
        </div>
      ) : null}

      <div className="sv-hud__bc">
        {world === "hub" && !cameraBusy ? (
          <div className="sv-portal-key">
            {!mobile || showRingHint ? <p className="sv-hint">Hover a ring or pick a department</p> : null}
            <nav className="sv-portal-key__list" aria-label="Department portals">
              {HUB_DEPARTMENTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`sv-portal-key__item${hoveredPortal === d.id ? " is-on" : ""}`}
                  style={{ "--c": PORTAL_COLORS[d.id] }}
                  onClick={() => enterPortal(d.id)}
                >
                  <span className="sv-portal-key__dot" aria-hidden />
                  {d.portalLabel}
                </button>
              ))}
            </nav>
          </div>
        ) : prompt ? (
          <button type="button" className="sv-prompt" style={{ "--c": prompt.color ?? "#22d3ee" }} onClick={triggerFocused}>
            <kbd>{isTouch ? "Tap" : "Click"}</kbd>
            <span>
              <small>{prompt.verb}</small>
              {prompt.label}
            </span>
          </button>
        ) : active && !locked && !isTouch ? (
          <p className="sv-hint">Click a cyan marker to inspect · drag to look</p>
        ) : null}
      </div>

      {locked && active ? <div className="sv-crosshair" aria-hidden /> : null}
      <div className={`sv-fade${transitioning ? " is-on" : ""}`} aria-hidden />
    </div>
  );
}
