import { useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { stationRig, stepFlight } from "../camera/cameraRig";
import { useStore } from "../store";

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

/** Binds a camera rig to this canvas's camera and advances its flights every frame. */
export default function CameraTransitionController({ rig = stationRig, onStep }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const docked = useStore((s) => Boolean(s.panel?.dock));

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

  useFrame((_, dt) => {
    if (stepFlight(rig, Math.min(dt, 0.05))) onStep?.();
    applyDockFraming(camera, size.width, size.height, docked);
  });

  return null;
}
