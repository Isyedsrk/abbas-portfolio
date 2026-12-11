import { useEffect, useRef, useState } from "react";
import { exitExplore, resume, returnToHub } from "../actions";
import { updateSettings, useStore } from "../store";
import { ControlsList } from "./GameHUD";

export function Settings() {
  const settings = useStore((s) => s.settings);
  const exploring = useStore((s) => s.mode === "explore");
  return (
    <div className="sv-settings">
      <fieldset className="sv-field">
        <legend>Graphics quality</legend>
        <div className="sv-seg" role="radiogroup" aria-label="Graphics quality">
          {["low", "high"].map((q) => (
            <button key={q} type="button" role="radio" aria-checked={settings.quality === q} className={settings.quality === q ? "is-on" : ""} onClick={() => updateSettings({ quality: q })}>
              {q === "low" ? "Performance" : "High"}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="sv-field sv-field--check">
        <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} />
        Reduce motion (stop ambient animation, instant transitions)
      </label>
      {exploring ? (
        <>
          <label className="sv-field sv-field--row">
            <span>Look sensitivity</span>
            <input type="range" min="0.3" max="2.5" step="0.1" value={settings.sensitivity} onChange={(e) => updateSettings({ sensitivity: Number(e.target.value) })} />
            <output>{settings.sensitivity.toFixed(1)}×</output>
          </label>
          <label className="sv-field sv-field--check">
            <input type="checkbox" checked={settings.invertY} onChange={(e) => updateSettings({ invertY: e.target.checked })} />
            Invert vertical look
          </label>
          <label className="sv-field sv-field--check">
            <input type="checkbox" checked={settings.showControls} onChange={(e) => updateSettings({ showControls: e.target.checked })} />
            Show controls guide while exploring
          </label>
          <label className="sv-field sv-field--check">
            <input type="checkbox" checked={settings.sound !== false} onChange={(e) => updateSettings({ sound: e.target.checked })} />
            Ambient sound (hub &amp; portals)
          </label>
        </>
      ) : null}
    </div>
  );
}

export default function PauseMenu() {
  const paused = useStore((s) => s.paused);
  const world = useStore((s) => s.world);
  const [view, setView] = useState("menu");
  const resumeBtn = useRef(null);

  useEffect(() => {
    if (paused) {
      setView("menu");
      window.setTimeout(() => resumeBtn.current?.focus(), 0);
    }
  }, [paused]);

  if (!paused) return null;

  return (
    <div className="sv-modal" role="presentation">
      <section className="sv-panel sv-panel--menu" role="dialog" aria-modal="true" aria-labelledby="sv-pause-title">
        <header className="sv-panel__header">
          <div>
            <p className="sv-panel__eyebrow">Paused</p>
            <h2 className="sv-panel__title" id="sv-pause-title">
              {view === "menu" ? "Menu" : view === "settings" ? "Settings" : "Controls"}
            </h2>
          </div>
          {view !== "menu" ? (
            <button type="button" className="sv-btn sv-btn--ghost" onClick={() => setView("menu")}>
              ← Back
            </button>
          ) : null}
        </header>

        {view === "menu" ? (
          <nav className="sv-menu" aria-label="Pause menu">
            <button ref={resumeBtn} type="button" className="sv-menu__item sv-menu__item--primary" onClick={resume}>
              Resume exploration
            </button>
            {world !== "hub" ? (
              <button type="button" className="sv-menu__item" onClick={returnToHub}>
                Return to Central Hub
              </button>
            ) : null}
            <button type="button" className="sv-menu__item" onClick={() => setView("settings")}>
              Settings
            </button>
            <button type="button" className="sv-menu__item" onClick={() => setView("controls")}>
              Controls
            </button>
            {world === "hub" ? (
              <button type="button" className="sv-menu__item" onClick={exitExplore}>
                Return to 2D Portfolio
              </button>
            ) : null}
          </nav>
        ) : null}
        {view === "settings" ? <Settings /> : null}
        {view === "controls" ? <ControlsList /> : null}
      </section>
    </div>
  );
}
