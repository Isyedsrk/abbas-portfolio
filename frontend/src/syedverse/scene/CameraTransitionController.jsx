import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { stationRig, stepFlight } from "../camera/cameraRig";
import { exhibitRayGap, fittedExhibitPosition, getHotspot } from "../hotspots";
import { getState, useStore } from "../store";

const DOCK_BREAKPOINT = 720;

/** Shift the frustum so a right-side docked panel does not cover the thing the camera is facing. */
function applyDockFraming(camera, width, height, docked) {
  if (typeof camera.clearViewOffset !== "function") return;
  if (!docked || width <= DOCK_BREAKPOINT) {
    if (camera.view) camera.clearViewOffset();
    return;
  }
  const dockW = Math.min(420, width * 0.36) + 20;
  camera.setViewOffset(width, height, dockW * 0.52, 0, width, height);
}

const RAY_SLACK = 0.45;

function dampTo(camera, target, dt) {
  const dx = target[0] - camera.position.x;
  const dy = target[1] - camera.position.y;
  const dz = target[2] - camera.position.z;
  if (Math.hypot(dx, dy, dz) < 0.02) {
    camera.position.set(target[0], target[1], target[2]);
    return true;
  }
  const k = 1 - Math.exp(-10 * dt);
  camera.position.x += dx * k;
  camera.position.y += dy * k;
  camera.position.z += dz * k;
  return false;
}

/**
 * Skills and Experience exhibits are framed for a wide viewport. When the phone
 * splits the canvas into the top pane, fit the screen width as well and slide
 * the camera back along the same ray. Flights already aimed at that screen pick
 * up the fitted destination; a camera that has walked off the ray is left alone.
 */
function fitExhibitFraming(camera, rig, aspect, dt) {
  const s = getState();
  if (s.world !== "skills" && s.world !== "experience") return;
  if (!s.activeHotspot) return;
  const hotspot = getHotspot(s.activeHotspot);
  if (!hotspot?.lookAt || !hotspot.cameraPosition) return;
  const fitted = fittedExhibitPosition(hotspot, aspect);
  if (rig.active && exhibitRayGap(hotspot, rig.to.pos.x, rig.to.pos.y, rig.to.pos.z) < RAY_SLACK) {
    rig.to.pos.set(fitted[0], fitted[1], fitted[2]);
    return;
  }
  if (!rig.active && exhibitRayGap(hotspot, camera.position.x, camera.position.y, camera.position.z) < RAY_SLACK) {
    dampTo(camera, fitted, dt);
  }
}

/** Binds a camera rig to this canvas's camera and advances its flights every frame. */
export default function CameraTransitionController({ rig = stationRig, onStep }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const docked = useStore((s) => Boolean(s.panel?.dock || s.dockFrame));
  const applied = useRef({ aspect: -1, id: "" });

  useEffect(() => {
    rig.camera = camera;
    return () => {
      if (rig.camera === camera) {
        rig.active = false;
        rig.onArrive = null;
        rig.camera = null;
      }
      if (camera.view) camera.clearViewOffset();
    };
  }, [camera, rig]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const aspect = size.width / Math.max(1, size.height);
    const s = getState();
    const exhibit = (s.world === "skills" || s.world === "experience") && s.activeHotspot;
    if (exhibit) {
      const changed = applied.current.id !== s.activeHotspot || Math.abs(applied.current.aspect - aspect) > 0.015;
      if (rig.active || changed) {
        fitExhibitFraming(camera, rig, aspect, dt);
        if (!rig.active) {
          const hotspot = getHotspot(s.activeHotspot);
          const fitted = hotspot ? fittedExhibitPosition(hotspot, aspect) : null;
          const settled = fitted && Math.hypot(
            fitted[0] - camera.position.x,
            fitted[1] - camera.position.y,
            fitted[2] - camera.position.z
          ) < 0.03;
          if (settled || (hotspot && exhibitRayGap(hotspot, camera.position.x, camera.position.y, camera.position.z) >= RAY_SLACK)) {
            applied.current = { aspect, id: s.activeHotspot };
          }
        } else {
          applied.current = { aspect, id: s.activeHotspot };
        }
      }
    } else {
      applied.current = { aspect: -1, id: "" };
    }
    if (stepFlight(rig, dt)) onStep?.();
    applyDockFraming(camera, size.width, size.height, docked);
  });

  return null;
}
