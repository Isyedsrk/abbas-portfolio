import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SafeBoundary from "./SafeBoundary";
import DepartmentPanel from "./ui/DepartmentPanel";
import useMobileInspect from "./useMobileInspect";
import GameHUD from "./ui/GameHUD";
import TouchControls from "./ui/TouchControls";
import PauseMenu from "./ui/PauseMenu";
import useStationKeys from "./useStationKeys";
import useViewHistory from "./useViewHistory";
import useAmbientAudio from "./useAmbientAudio";
import { getDepartment } from "./layouts";
import { setState, useStore } from "./store";
import { bindLeave3D } from "./actions";
import { profile } from "../data/portfolio";
import "./syedverse.css";

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const PANEL_TITLES = { about: "About", projects: "Projects", skills: "Skills", experience: "Experience", contact: "Contact", settings: "Settings" };

function usePageTitle() {
  const title = useStore((s) => {
    if (s.panel) return PANEL_TITLES[s.panel.type] ?? null;
    if (s.mode === "explore" && s.world !== "hub") return getDepartment(s.world)?.label ?? null;
    return null;
  });
  useEffect(() => {
    document.title = title ? `${title} · ${profile.brand}` : `${profile.brand} — ${profile.name}`;
  }, [title]);
}

/**
 * Immersive 3D station at `/explore`. The 2D portfolio navbar is not mounted here;
 * department travel is the portals plus the compact HUD.
 */
export default function SyedverseApp() {
  const navigate = useNavigate();
  const [webgl] = useState(detectWebGL);
  const [Experience, setExperience] = useState(null);
  const [chunkLoading, setChunkLoading] = useState(true);
  const [assets, setAssets] = useState({ loaded: 0, total: 0 });
  const [sceneReady, setSceneReady] = useState(false);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const mounted = useRef(true);

  const reduce = useStore((s) => s.settings.reducedMotion);
  const mobileInspect = useMobileInspect();
  const splitInspect = useStore((s) => {
    if (s.panel?.dock) return true;
    return mobileInspect && (s.world === "skills" || s.world === "experience") && Boolean(s.activeHotspot);
  });

  useEffect(() => {
    bindLeave3D(() => navigate("/", { replace: false }));
    return () => bindLeave3D(null);
  }, [navigate]);

  useEffect(() => {
    mounted.current = true;
    setState({
      mode: "explore",
      world: "hub",
      paused: false,
      panel: null,
      transitioning: false,
      focused: null,
      hoveredPortal: null,
      activeHotspot: null,
      viewDepth: 0,
      cameraBusy: false,
      dockFrame: false,
      hubRestore: false,
    });
    document.body.classList.add("sv-body");
    return () => {
      mounted.current = false;
      document.body.classList.remove("sv-body");
      document.title = "SYDEV — Syed Bakhtawar Abbas";
    };
  }, []);
  useStationKeys();
  useViewHistory();
  usePageTitle();
  useAmbientAudio(sceneReady);

  useEffect(() => {
    if (!webgl) return;
    setChunkLoading(true);
    import("./Experience")
      .then((m) => {
        if (!mounted.current) return;
        setExperience(() => m.default);
        setChunkLoading(false);
      })
      .catch((e) => {
        if (!mounted.current) return;
        setChunkLoading(false);
        setError(`download failed: ${e?.message ?? "network error"}`);
      });
  }, [webgl, attempt]);

  const onProgress = useCallback((p) => setAssets(p), []);
  const onReady = useCallback(() => setSceneReady(true), []);
  const onSceneFailure = useCallback((message) => {
    setError(message);
    setSceneReady(false);
    setState({ paused: false });
  }, []);
  const onContextLost = useCallback(() => onSceneFailure("the graphics context was lost"), [onSceneFailure]);

  const retry = () => {
    setError(null);
    setSceneReady(false);
    setExperience(null);
    setAttempt((a) => a + 1);
  };

  let status;
  if (!webgl) status = { kind: "unavailable" };
  else if (error) status = { kind: "error", message: error, onRetry: retry };
  else if (sceneReady) status = { kind: "ready" };
  else {
    const ratio = assets.total ? assets.loaded / assets.total : 0;
    status = {
      kind: "loading",
      progress: chunkLoading ? 0 : Math.min(99, Math.round(ratio * 100)),
    };
  }

  const has3D = webgl && !error;

  return (
    <div className={`sv-root${reduce ? " sv-reduce" : ""}${splitInspect ? " sv-inspect" : ""}`} data-mode="explore">
      <div className="sv-backdrop" aria-hidden />
      {has3D && Experience ? (
        <SafeBoundary key={attempt} onError={(e) => onSceneFailure(e?.message ?? "unknown error")} fallback={null}>
          <div className={`sv-scene${sceneReady ? " is-ready" : ""}`}>
            <Experience onReady={onReady} onProgress={onProgress} onContextLost={onContextLost} />
          </div>
        </SafeBoundary>
      ) : null}

      <main className="sv-main">
        {!sceneReady ? (
          status.kind === "loading" ? (
            <div className="sv-prep">
              <p className="sv-prep__label">Preparing station</p>
              <div
                className="sv-prep__bar"
                role="progressbar"
                aria-label="Preparing station"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={status.progress ?? 0}
              >
                <span className="sv-prep__fill" />
              </div>
            </div>
          ) : (
            <p className="sv-boot-inline" role="status">
              {status.kind === "unavailable" ? (
                "3D isn’t available in this browser."
              ) : (
                <>
                  The station couldn&apos;t load.{" "}
                  <button type="button" className="sv-btn sv-btn--small" onClick={retry}>
                    Retry
                  </button>
                </>
              )}
            </p>
          )
        ) : null}
        <DepartmentPanel />
      </main>

      <GameHUD />
      {sceneReady ? (
        <>
          <TouchControls />
          <PauseMenu />
        </>
      ) : null}
    </div>
  );
}
