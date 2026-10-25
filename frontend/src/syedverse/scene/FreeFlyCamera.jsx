import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getState, hasModalPanel, isGameplayActive, setState, useStore } from "../store";
import { input } from "../input";
import { HUB_ORBIT_LIMIT, HUB_PIVOT, HUB_VIEW, getLayout } from "../layouts";
import { resolveCollisions } from "../collision";
import { cancelFlight, flyTo, galleryOrbit, hubOrbit, resetGalleryOrbit, resetHubOrbit, stationRig } from "../camera/cameraRig";

const WALK_SPEED = 4.2;
const BOOST = 1.8;
const RISE_SPEED = 2.4;
const DRAG_LOOK = 0.0026;
const KEY_TURN_SPEED = 1.9;
const PITCH_LIMIT = 1.35;

const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const wish = new THREE.Vector3();

// Hub: the camera orbits the character at the centre of the portal arc. Looking slightly down keeps
// the portals in the upper half, clear of the welcome card.
const PORTRAIT = { pos: [0, 3.1, 9.0], look: [0, 1.6, -3] };
const HALF_ARC = (40 * Math.PI) / 180;
const EXPLORE_FOV = 62;
const FOV_RANGE = [36, 66];
const ZOOM_RANGE = [0.6, 1.25];
const ORBIT_DRAG = 0.0032;
const POLAR_LIMIT = 0.26;
const GALLERY_POLAR = 0.42;
const GALLERY_ZOOM = [0.72, 1.28];
const GALLERY_RADIUS = 5.5;
const DRAG_THRESHOLD = 6;

const lookAt = new THREE.Vector3();

function frameFov(camera) {
  const fit = (2 * Math.atan(Math.tan(HALF_ARC) / camera.aspect) * 180) / Math.PI;
  const fov = Math.round(Math.min(74, Math.max(44, fit)));
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

/** Swing the hub camera around the character. Azimuth 0 is the rear view; zoom scales the distance. */
function applyHubOrbit(camera, azimuth, polar, zoom) {
  const base = camera.aspect < 1 ? PORTRAIT : HUB_VIEW;
  const pivotZ = HUB_PIVOT[1];
  const radius = (base.pos[2] - pivotZ) * zoom;
  const reach = pivotZ - base.look[2];
  const face = Math.PI + azimuth;
  camera.position.set(
    HUB_PIVOT[0] + Math.sin(azimuth) * radius,
    base.pos[1] + polar - (1 - zoom) * 0.35,
    pivotZ + Math.cos(azimuth) * radius
  );
  lookAt.set(HUB_PIVOT[0] + Math.sin(face) * reach, base.look[1] + polar * 0.35, pivotZ + Math.cos(face) * reach);
  camera.lookAt(lookAt);
  frameFov(camera);
}

function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

const hubInputAllowed = (s) =>
  s.world === "hub" && !hasModalPanel(s) && !s.paused && !s.transitioning && !s.cameraBusy;

/** Orbit the Projects podium until a hotspot flight takes over. */
const galleryInputAllowed = (s) =>
  s.world === "projects" &&
  !s.activeHotspot &&
  !hasModalPanel(s) &&
  !s.paused &&
  !s.transitioning &&
  !s.cameraBusy;

function applyGalleryOrbit(camera, azimuth, polar, zoom) {
  const layout = getLayout("projects");
  const [px, , pz] = layout.center;
  const radius = GALLERY_RADIUS * zoom;
  camera.position.set(px + Math.sin(azimuth) * radius, 1.92 + polar, pz + Math.cos(azimuth) * radius);
  lookAt.set(px, 1.28 + polar * 0.28, pz);
  camera.lookAt(lookAt);
  if (camera.fov !== EXPLORE_FOV) {
    camera.fov = EXPLORE_FOV;
    camera.updateProjectionMatrix();
  }
}

export default function FreeFlyCamera() {
  const { camera, gl, size } = useThree();
  const world = useStore((s) => s.world);
  const mode = useStore((s) => s.mode);
  const spawnNonce = useStore((s) => s.spawnNonce);
  const yaw = useRef(0);
  const pitch = useRef(-0.04);
  const fovTarget = useRef(EXPLORE_FOV);
  const velocity = useRef(new THREE.Vector3());

  useEffect(() => {
    camera.rotation.order = "YXZ";
  }, [camera]);

  // Place the camera whenever a new spawn is issued (initial load, portal, return to hub, mode switch).
  useEffect(() => {
    velocity.current.set(0, 0, 0);
    if (world === "hub" || mode === "guided") {
      if (stationRig.active) return;
      resetHubOrbit({ instant: true });
      applyHubOrbit(camera, 0, 0, 1);
      return;
    }
    cancelFlight(stationRig);
    fovTarget.current = EXPLORE_FOV;
    if (camera.fov !== EXPLORE_FOV) {
      camera.fov = EXPLORE_FOV;
      camera.updateProjectionMatrix();
    }
    if (world === "projects") resetGalleryOrbit({ instant: true });
    const { spawn } = getState();
    const s = spawn ?? getLayout(world).spawn;
    camera.position.set(...s.pos);
    yaw.current = s.yaw;
    pitch.current = -0.04;
    camera.rotation.set(pitch.current, yaw.current, 0, "YXZ");
    if (world === "projects" && !s.glideTo) applyGalleryOrbit(camera, 0, 0, 1);
    if (s.glideTo) {
      setState({ cameraBusy: true });
      const started = flyTo(stationRig, { ...s.glideTo, duration: 1.1, onArrive: () => setState({ cameraBusy: false }) });
      if (!started) setState({ cameraBusy: false });
    }
    // Resize must not re-run this; it would undo the visitor's position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spawnNonce, world, mode, camera]);

  // Re-frame the hub when the viewport changes shape.
  useEffect(() => {
    const s = getState();
    if (s.world === "hub" && !stationRig.active) applyHubOrbit(camera, hubOrbit.azimuth, hubOrbit.polar, hubOrbit.zoom);
  }, [camera, size.width, size.height]);

  // Drag to orbit (hub) or look around (departments); wheel to zoom. No pointer lock.
  useEffect(() => {
    const el = gl.domElement;
    let dragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    let pointerType = "mouse";

    const onDown = (e) => {
      const s = getState();
      if (input.overExhibit) return;
      if (!hubInputAllowed(s) && !galleryInputAllowed(s) && !isGameplayActive(s)) return;
      dragging = true;
      dragDist = 0;
      input.pointerDragged = false;
      lastX = e.clientX;
      lastY = e.clientY;
      pointerType = e.pointerType;
      el.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      if (dragDist < DRAG_THRESHOLD) return;
      input.pointerDragged = true;
      const s = getState();
      if (hubInputAllowed(s)) {
        const span = pointerType === "touch" ? 1.35 : 1;
        hubOrbit.azimuthTarget = THREE.MathUtils.clamp(hubOrbit.azimuthTarget - dx * ORBIT_DRAG * span, -HUB_ORBIT_LIMIT, HUB_ORBIT_LIMIT);
        hubOrbit.polarTarget = THREE.MathUtils.clamp(hubOrbit.polarTarget - dy * ORBIT_DRAG * 0.55 * span, -POLAR_LIMIT, POLAR_LIMIT);
        return;
      }
      if (galleryInputAllowed(s)) {
        const span = pointerType === "touch" ? 1.35 : 1;
        galleryOrbit.azimuthTarget -= dx * ORBIT_DRAG * 1.15 * span;
        galleryOrbit.polarTarget = THREE.MathUtils.clamp(galleryOrbit.polarTarget - dy * ORBIT_DRAG * 0.7 * span, -GALLERY_POLAR, GALLERY_POLAR);
        return;
      }
      if (!isGameplayActive(s)) return;
      const k = pointerType === "touch" ? 1.6 : 1.2;
      input.lookDX += dx * k;
      input.lookDY += dy * k;
    };
    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      el.releasePointerCapture?.(e.pointerId);
    };
    const onWheel = (e) => {
      if (input.overExhibit || ((getState().world === "skills" || getState().world === "experience") && getState().activeHotspot && input.exhibitWheel)) {
        e.preventDefault();
        input.exhibitWheel?.(e.deltaY);
        return;
      }
      const s = getState();
      if ((s.world === "skills" || s.world === "experience") && s.activeHotspot) return;
      const delta = THREE.MathUtils.clamp(e.deltaY, -120, 120);
      if (hubInputAllowed(s)) {
        e.preventDefault();
        hubOrbit.zoomTarget = THREE.MathUtils.clamp(hubOrbit.zoomTarget + delta * 0.0016, ...ZOOM_RANGE);
      } else if (galleryInputAllowed(s)) {
        e.preventDefault();
        galleryOrbit.zoomTarget = THREE.MathUtils.clamp(galleryOrbit.zoomTarget + delta * 0.0016, ...GALLERY_ZOOM);
      } else if (isGameplayActive(s)) {
        e.preventDefault();
        fovTarget.current = THREE.MathUtils.clamp(fovTarget.current + delta * 0.05, ...FOV_RANGE);
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = getState();
    const snap = s.settings.reducedMotion;

    // A scripted flight owns the camera; flights start from the default FOV for consistent framing.
    if (stationRig.active) {
      velocity.current.set(0, 0, 0);
      input.lookDX = 0;
      input.lookDY = 0;
      if (s.world !== "hub") {
        fovTarget.current = EXPLORE_FOV;
        if (Math.abs(camera.fov - EXPLORE_FOV) > 0.05) {
          camera.fov = damp(camera.fov, EXPLORE_FOV, 6, dt);
          camera.updateProjectionMatrix();
        }
      }
      return;
    }
    if (stationRig.settled) {
      yaw.current = stationRig.settled.yaw;
      pitch.current = stationRig.settled.pitch;
      stationRig.settled = null;
    }

    if (s.world === "hub" || s.mode === "guided") {
      // Hold the pose a portal flight ended on while the fade covers the world change.
      if (s.world !== "hub" || s.transitioning || s.cameraBusy) return;
      hubOrbit.azimuth = snap ? hubOrbit.azimuthTarget : damp(hubOrbit.azimuth, hubOrbit.azimuthTarget, 8, dt);
      hubOrbit.polar = snap ? hubOrbit.polarTarget : damp(hubOrbit.polar, hubOrbit.polarTarget, 8, dt);
      hubOrbit.zoom = snap ? hubOrbit.zoomTarget : damp(hubOrbit.zoom, hubOrbit.zoomTarget, 7, dt);
      applyHubOrbit(camera, hubOrbit.azimuth, hubOrbit.polar, hubOrbit.zoom);
      return;
    }

    if (s.world === "projects" && !s.activeHotspot && !s.cameraBusy && !stationRig.active) {
      galleryOrbit.azimuth = snap ? galleryOrbit.azimuthTarget : damp(galleryOrbit.azimuth, galleryOrbit.azimuthTarget, 8, dt);
      galleryOrbit.polar = snap ? galleryOrbit.polarTarget : damp(galleryOrbit.polar, galleryOrbit.polarTarget, 8, dt);
      galleryOrbit.zoom = snap ? galleryOrbit.zoomTarget : damp(galleryOrbit.zoom, galleryOrbit.zoomTarget, 7, dt);
      applyGalleryOrbit(camera, galleryOrbit.azimuth, galleryOrbit.polar, galleryOrbit.zoom);
      return;
    }
    if (s.mode !== "explore") return;

    if ((s.world === "skills" || s.world === "experience") && s.activeHotspot) {
      fovTarget.current = EXPLORE_FOV;
    }

    if (Math.abs(camera.fov - fovTarget.current) > 0.05) {
      camera.fov = snap ? fovTarget.current : damp(camera.fov, fovTarget.current, 9, dt);
      camera.updateProjectionMatrix();
    }

    const active = isGameplayActive(s);
    const k = input.keys;

    if (active) {
      const sens = s.settings.sensitivity * DRAG_LOOK * (camera.fov / EXPLORE_FOV);
      yaw.current -= input.lookDX * sens;
      pitch.current -= input.lookDY * sens * (s.settings.invertY ? -1 : 1);
      if (k.has("KeyJ")) yaw.current += KEY_TURN_SPEED * dt;
      if (k.has("KeyL")) yaw.current -= KEY_TURN_SPEED * dt;
      pitch.current = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitch.current));
    }
    input.lookDX = 0;
    input.lookDY = 0;

    camera.rotation.set(pitch.current, yaw.current, 0, "YXZ");

    let mx = 0;
    let mz = 0;
    let my = 0;
    if (active) {
      if (k.has("KeyW") || k.has("ArrowUp")) mz += 1;
      if (k.has("KeyS") || k.has("ArrowDown")) mz -= 1;
      if (k.has("KeyD") || k.has("ArrowRight")) mx += 1;
      if (k.has("KeyA") || k.has("ArrowLeft")) mx -= 1;
      if (k.has("Space")) my += 1;
      if (k.has("KeyC")) my -= 1;
      mx += input.joyX;
      mz += input.joyY;
      my += input.rise;
    }

    forward.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    right.set(-forward.z, 0, forward.x);
    wish.set(0, 0, 0).addScaledVector(forward, mz).addScaledVector(right, mx);
    if (wish.lengthSq() > 1) wish.normalize();
    const speed = WALK_SPEED * (k.has("ShiftLeft") || k.has("ShiftRight") ? BOOST : 1);
    wish.multiplyScalar(speed);
    wish.y = my * RISE_SPEED;

    const smoothing = 1 - Math.exp(-(active ? 10 : 14) * dt);
    velocity.current.lerp(wish, smoothing);

    if (velocity.current.lengthSq() > 1e-6) {
      const layout = getLayout(s.world);
      const nx = camera.position.x + velocity.current.x * dt;
      const nz = camera.position.z + velocity.current.z * dt;
      const [cx, cz] = resolveCollisions(nx, nz, layout);
      const [minY, maxY] = layout.yRange;
      camera.position.set(cx, Math.max(minY, Math.min(maxY, camera.position.y + velocity.current.y * dt)), cz);
    }
  });

  return null;
}
