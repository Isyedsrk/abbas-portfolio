import { useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, useProgress } from "@react-three/drei";
import * as THREE from "three";
import SpaceStation from "./scene/SpaceStation";
import { HUB_FOV, HUB_VIEW } from "./layouts";
import { getState, updateSettings, useStore } from "./store";

function ProgressReporter({ onProgress }) {
  const { loaded, total, active } = useProgress();
  useEffect(() => {
    onProgress?.({ loaded, total, active });
  }, [loaded, total, active, onProgress]);
  return null;
}

/**
 * The 3D station canvas (lazy chunk). All navigation UI lives in the shell (SyedverseApp), so the
 * portfolio stays usable while this loads, or if it never can.
 */
export default function Experience({ onReady, onProgress, onContextLost }) {
  const quality = useStore((s) => s.settings.quality);
  const anyOverlay = useStore((s) => Boolean((s.panel && !s.panel.dock) || s.paused));
  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const dpr = quality === "high" ? [1, 2] : [0.85, 1.25];
  const frameloop = anyOverlay ? "demand" : "always";

  return (
    <div className="sv-stage">
      <ProgressReporter onProgress={onProgress} />
      <div className="sv-canvas">
        <Canvas
          dpr={dpr}
          frameloop={frameloop}
          camera={{ fov: HUB_FOV, near: 0.1, far: 400, position: HUB_VIEW.pos }}
          gl={{ antialias: quality === "high", powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
          onCreated={({ gl }) => {
            let lostTimer = null;
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              clearTimeout(lostTimer);
              // R3F force-loses the context of a canvas it unmounts; only report losses of the live one.
              lostTimer = setTimeout(() => {
                if (aliveRef.current && gl.domElement.isConnected) onContextLost?.();
              }, 3000);
            });
            gl.domElement.addEventListener("webglcontextrestored", () => clearTimeout(lostTimer));
            gl.domElement.setAttribute("tabindex", "-1");
            gl.domElement.setAttribute("aria-label", "3D space station. Use the menu or click a portal to open a section.");
          }}
        >
          <PerformanceMonitor
            flipflops={2}
            onDecline={() => {
              if (getState().settings.quality === "high") updateSettings({ quality: "low" });
            }}
          />
          <SpaceStation onReady={onReady} />
        </Canvas>
      </div>
    </div>
  );
}
