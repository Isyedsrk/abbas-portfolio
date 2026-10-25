import * as THREE from "three";
import { HUB_PIVOT, HUB_VIEW } from "../layouts";

/**
 * Centralised camera flights. Exactly one component per canvas (CameraTransitionController)
 * advances a rig; every other camera owner must yield while `rig.active` is true.
 *
 * Orientation is interpolated as yaw/pitch with zero roll, so the camera always stays upright and
 * takes the shortest way round instead of flipping.
 */

const euler = new THREE.Euler(0, 0, 0, "YXZ");
const PITCH_LIMIT = 1.2;

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Yaw/pitch for a camera at `position` looking at `lookAt`. Yaw 0 looks toward -Z. */
export function orientationTowards(position, lookAt) {
  const dx = lookAt[0] - position[0];
  const dy = lookAt[1] - position[1];
  const dz = lookAt[2] - position[2];
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

export function createCameraRig() {
  return {
    camera: null,
    active: false,
    elapsed: 0,
    duration: 1,
    from: { pos: new THREE.Vector3(), yaw: 0, pitch: 0 },
    to: { pos: new THREE.Vector3(), yaw: 0, pitch: 0 },
    /** Optional [x, z]: travel around this point instead of through it (room centrepieces). */
    pivot: null,
    onArrive: null,
    /** Final { yaw, pitch } of the last completed flight, for the camera owner to adopt. */
    settled: null,
  };
}

/** The station canvas rig. */
export const stationRig = createCameraRig();

/**
 * Hub orbit state (angles in radians, zoom as a distance factor). Targets are written by input
 * and by "Home"; the camera eases the current values toward them.
 */
export const hubOrbit = { azimuth: 0, polar: 0, zoom: 1, azimuthTarget: 0, polarTarget: 0, zoomTarget: 1 };

export function resetHubOrbit({ instant = false } = {}) {
  hubOrbit.azimuthTarget = 0;
  hubOrbit.polarTarget = 0;
  hubOrbit.zoomTarget = 1;
  if (instant) {
    hubOrbit.azimuth = 0;
    hubOrbit.polar = 0;
    hubOrbit.zoom = 1;
  }
}

const lookAt = new THREE.Vector3();
/** Same FOV as the Canvas default so the first Hub load and every return match. */
const HUB_FOV = 52;

export function setHubViewportAspect() {
  /* Viewport aspect no longer drives Hub FOV; kept so existing callers stay valid. */
}

function applyHubFov(camera) {
  if (Math.abs(camera.fov - HUB_FOV) > 0.01) {
    camera.fov = HUB_FOV;
    camera.updateProjectionMatrix();
  }
}

/** Canonical Hub overview. Azimuth 0 is the rear view. */
export function applyHubOrbit(camera, azimuth = 0, polar = 0, zoom = 1) {
  const pivotZ = HUB_PIVOT[1];
  const radius = (HUB_VIEW.pos[2] - pivotZ) * zoom;
  const reach = pivotZ - HUB_VIEW.look[2];
  const face = Math.PI + azimuth;
  camera.position.set(
    HUB_PIVOT[0] + Math.sin(azimuth) * radius,
    HUB_VIEW.pos[1] + polar - (1 - zoom) * 0.35,
    pivotZ + Math.cos(azimuth) * radius
  );
  lookAt.set(HUB_PIVOT[0] + Math.sin(face) * reach, HUB_VIEW.look[1] + polar * 0.35, pivotZ + Math.cos(face) * reach);
  camera.lookAt(lookAt);
  applyHubFov(camera);
}

/**
 * Drop department / inspection camera state and put the Hub camera on the default overview.
 * Shared by every exit path so return-to-hub cannot keep a close-up pose or department FOV.
 */
export function restoreHubCamera(camera) {
  cancelFlight(stationRig);
  stationRig.settled = null;
  resetHubOrbit({ instant: true });
  resetGalleryOrbit({ instant: true });
  if (!camera) return;
  if (typeof camera.clearViewOffset === "function" && camera.view) camera.clearViewOffset();
  applyHubOrbit(camera, 0, 0, 1);
  camera.updateProjectionMatrix();
}

/** Projects gallery: orbit the central podium. Separate from hubOrbit so Home never inherits it. */
export const galleryOrbit = { azimuth: 0, polar: 0, zoom: 1, azimuthTarget: 0, polarTarget: 0, zoomTarget: 1 };

export function resetGalleryOrbit({ instant = false } = {}) {
  galleryOrbit.azimuthTarget = 0;
  galleryOrbit.polarTarget = 0;
  galleryOrbit.zoomTarget = 1;
  if (instant) {
    galleryOrbit.azimuth = 0;
    galleryOrbit.polar = 0;
    galleryOrbit.zoom = 1;
  }
}

/** Resume podium orbit from a world pose so closing inspect does not snap the camera. */
export function syncGalleryOrbitFromPose(position, center, radius = 5.5) {
  const [px, pz] = center;
  const dx = position[0] - px;
  const dz = position[2] - pz;
  const az = Math.atan2(dx, dz);
  const zoom = Math.min(1.28, Math.max(0.72, Math.hypot(dx, dz) / radius));
  const polar = Math.min(0.42, Math.max(-0.42, position[1] - 1.92));
  galleryOrbit.azimuth = galleryOrbit.azimuthTarget = az;
  galleryOrbit.polar = galleryOrbit.polarTarget = polar;
  galleryOrbit.zoom = galleryOrbit.zoomTarget = zoom;
}

export function readPose(rig) {
  const cam = rig.camera;
  if (!cam) return null;
  euler.setFromQuaternion(cam.quaternion, "YXZ");
  return { position: cam.position.toArray(), yaw: euler.y, pitch: euler.x };
}

/**
 * Start (or replace) a flight. Pass either `lookAt` or an explicit `yaw`/`pitch`.
 * Returns false when the rig has no camera yet.
 */
export function flyTo(rig, { position, lookAt, yaw, pitch, duration, pivot = null, instant = false, onArrive }) {
  const cam = rig.camera;
  if (!cam) return false;
  euler.setFromQuaternion(cam.quaternion, "YXZ");
  rig.from.pos.copy(cam.position);
  rig.from.yaw = euler.y;
  rig.from.pitch = euler.x;

  const target = lookAt ? orientationTowards(position, lookAt) : { yaw, pitch };
  rig.to.pos.set(position[0], position[1], position[2]);
  rig.to.yaw = rig.from.yaw + wrap(target.yaw - rig.from.yaw);
  rig.to.pitch = clamp(target.pitch, -PITCH_LIMIT, PITCH_LIMIT);

  const travel = rig.from.pos.distanceTo(rig.to.pos);
  const turn = Math.abs(rig.to.yaw - rig.from.yaw);
  rig.duration = instant ? 0 : duration ?? clamp(0.7 + travel * 0.075 + turn * 0.18, 0.8, 1.9);
  rig.pivot = pivot;
  rig.elapsed = 0;
  rig.onArrive = onArrive ?? null;
  rig.settled = null;
  rig.active = true;
  return true;
}

export function cancelFlight(rig) {
  rig.active = false;
  rig.onArrive = null;
  rig.settled = null;
}

function lerpPosition(rig, k, out) {
  const a = rig.from.pos;
  const b = rig.to.pos;
  if (!rig.pivot) return out.lerpVectors(a, b, k);
  const [px, pz] = rig.pivot;
  const a0 = Math.atan2(a.x - px, a.z - pz);
  const a1 = a0 + wrap(Math.atan2(b.x - px, b.z - pz) - a0);
  const r0 = Math.hypot(a.x - px, a.z - pz);
  const r1 = Math.hypot(b.x - px, b.z - pz);
  const ang = a0 + (a1 - a0) * k;
  const r = r0 + (r1 - r0) * k;
  return out.set(px + Math.sin(ang) * r, a.y + (b.y - a.y) * k, pz + Math.cos(ang) * r);
}

/** Advance the active flight. Returns true while the rig owns the camera this frame. */
export function stepFlight(rig, dt) {
  const cam = rig.camera;
  if (!rig.active || !cam) return false;
  rig.elapsed += dt;
  const t = rig.duration > 0 ? Math.min(1, rig.elapsed / rig.duration) : 1;
  const k = easeInOutCubic(t);
  lerpPosition(rig, k, cam.position);
  cam.rotation.set(
    rig.from.pitch + (rig.to.pitch - rig.from.pitch) * k,
    rig.from.yaw + (rig.to.yaw - rig.from.yaw) * k,
    0,
    "YXZ"
  );
  if (t >= 1) {
    rig.active = false;
    rig.settled = { yaw: rig.to.yaw, pitch: rig.to.pitch };
    const done = rig.onArrive;
    rig.onArrive = null;
    done?.();
  }
  return true;
}
