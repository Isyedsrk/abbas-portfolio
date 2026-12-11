import { getState, setState } from "./store";
import { HUB_VIEW, getLayout, hubPortals } from "./layouts";
import { clearInput } from "./input";
import { cancelFlight, flyTo, readPose, resetGalleryOrbit, resetHubOrbit, restoreHubCamera, stationRig, syncGalleryOrbitFromPose } from "./camera/cameraRig";
import { DEPARTMENT_PIVOTS, findHotspotFor, getHotspot } from "./hotspots";
import { playHubAmbient, playPortalEntry, stopStationAudio } from "./audio";

/* ---------------- Pointer lock ---------------- */

let expectedUnlock = false;
let lastUnlockAt = 0;

export function getCanvasElement() {
  return document.querySelector(".sv-canvas canvas");
}

export function requestLook() {
  const canvas = getCanvasElement();
  const s = getState();
  if (!canvas || s.isTouch || document.pointerLockElement === canvas) return;
  try {
    const result = canvas.requestPointerLock?.();
    // Chrome rejects re-locking within ~1s of an Esc; drag-to-look still works in that case.
    if (result && typeof result.catch === "function") result.catch(() => {});
  } catch {
    /* pointer lock unsupported */
  }
}

export function releaseLook() {
  if (document.pointerLockElement) {
    expectedUnlock = true;
    document.exitPointerLock?.();
  }
}

/** Wired once by the experience. Opens the pause menu when the browser releases the lock (Esc). */
export function handlePointerLockChange() {
  const locked = Boolean(document.pointerLockElement);
  setState({ pointerLocked: locked });
  if (!locked) {
    lastUnlockAt = performance.now();
    clearInput();
    const s = getState();
    if (!expectedUnlock && s.mode === "explore" && !s.panel) setState({ paused: true });
    expectedUnlock = false;
  }
}

export const unlockedRecently = () => performance.now() - lastUnlockAt < 250;

/* ---------------- World navigation ---------------- */

const FADE_MS = 280;
let transitionTimer = null;

function markVisited(world) {
  if (world === "hub") return;
  const { visited } = getState();
  if (!visited.includes(world)) setState({ visited: [...visited, world] });
}

/**
 * Move to a world ("hub" or a department id). Optional spawn overrides the layout default.
 * `from` is used when returning to the hub so you appear in front of the portal you came through.
 */
/** Camera views the Back button can restore: { pose, hotspotId, panel }. Reset on world change. */
const viewHistory = [];

function clearViewHistory() {
  viewHistory.length = 0;
}

/**
 * Move to a world ("hub" or a department id). Optional spawn overrides the layout default.
 * `glide`: arrive just inside the entrance and fly to the spawn point instead of appearing there.
 */
export function goTo(world, { spawn, glide = false } = {}) {
  const s = getState();
  if (s.transitioning) return;
  releaseLook();
  clearInput();
  cancelFlight(stationRig);
  dockClosePending = false;
  afterDockClose = null;
  const reduce = s.settings.reducedMotion;
  const crossing = s.world !== world;
  // Hub ↔ department (and department ↔ department) fades use the portal cue.
  if (crossing) playPortalEntry();
  setState({
    transitioning: true,
    panel: null,
    paused: false,
    focused: null,
    cameraBusy: false,
    dockFrame: false,
    hoveredPortal: null,
    hubRestore: world === "hub",
  });

  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => {
    let target = spawn;
    if (!target) {
      const layout = getLayout(world);
      target = layout.spawn;
      if (glide && layout.exitPortal && !reduce) {
        const [x, y, z] = layout.spawn.pos;
        target = {
          pos: [x, y + 0.25, layout.exitPortal.position[2] - 0.9],
          yaw: layout.spawn.yaw,
          glideTo: { position: [x, y, z], yaw: layout.spawn.yaw, pitch: -0.04 },
        };
      }
    }
    if (world === "hub") {
      resetHubOrbit({ instant: true });
      resetGalleryOrbit({ instant: true });
      restoreHubCamera(stationRig.camera);
    }
    clearViewHistory();
    setState((st) => ({
      world,
      spawn: target ?? null,
      spawnNonce: st.spawnNonce + 1,
      activeHotspot: null,
      viewDepth: 0,
      hubRestore: world === "hub",
    }));
    markVisited(world);
    window.setTimeout(() => {
      setState({ transitioning: false, hubRestore: false });
      // Fully inside the destination (hub or department): ambient resumes.
      if (crossing) playHubAmbient();
    }, reduce ? 0 : FADE_MS);
  }, reduce ? 0 : FADE_MS);
}

export const enterDepartment = (id) => goTo(id, { glide: true });

export function returnToHub() {
  goTo("hub", { spawn: { pos: HUB_VIEW.pos, yaw: 0, restoreHub: true } });
}

/* ---------------- Camera flights ---------------- */

/** Explore hub: fly up to a portal, face it, then step through. */
export function enterPortal(id) {
  const s = getState();
  if (s.transitioning || s.world !== "hub") return;
  const portal = hubPortals.find((p) => p.id === id);
  if (!portal) return;
  releaseLook();
  clearInput();
  // Approach: hub ambient → portal entry for every department ring.
  playPortalEntry();
  setState({ panel: null, paused: false, cameraBusy: true, hoveredPortal: id });
  const started = flyTo(stationRig, {
    ...portal.entry,
    instant: s.settings.reducedMotion,
    onArrive: () => {
      // Keep portal audio through the world fade; goTo clears cameraBusy.
      enterDepartment(id);
    },
  });
  if (!started) enterDepartment(id);
}

/** Department exit portal: approach it, then return to the hub. */
export function leaveDepartment() {
  const s = getState();
  if (s.transitioning || s.world === "hub") return;
  const exit = getLayout(s.world).exitPortal;
  // Exit: department ambient → portal entry, then hub ambient after arrival.
  playPortalEntry();
  setState({ panel: null, cameraBusy: true, activeHotspot: null });
  const [x, , z] = exit.position;
  const fz = Math.cos(exit.rotY);
  const started = flyTo(stationRig, {
    position: [x, 1.72, z + fz * 2.3],
    lookAt: [x, 1.15, z],
    instant: s.settings.reducedMotion,
    onArrive: () => {
      returnToHub();
    },
  });
  if (!started) returnToHub();
}

/** Skills and Experience show details on the in-world screen; only other departments dock a sidebar. */
function usesDockedPanel(h) {
  return Boolean(h?.panel) && h.departmentId !== "skills" && h.departmentId !== "experience";
}

function hotspotPanel(h) {
  return usesDockedPanel(h) ? { ...h.panel, dock: true, hotspotId: h.id } : null;
}

/** Project sidebars wait until the inspect flight has finished. */
function defersSidebar(h) {
  return h?.departmentId === "projects" && usesDockedPanel(h);
}

/** True while a project sidebar is playing its close animation. */
let dockClosePending = false;
let afterDockClose = null;

function beginProjectSidebarClose(next) {
  const s = getState();
  if (s.panel?.closing) return;
  if (!s.panel?.dock || s.settings.reducedMotion) {
    next();
    return;
  }
  afterDockClose = next;
  dockClosePending = true;
  setState({ panel: { ...s.panel, closing: true }, cameraBusy: true });
}

/**
 * Closing a docked project inspect waits for the sidebar to finish closing, then flies back.
 * If the camera is still travelling and the sidebar is not open yet, it returns immediately.
 */
export function closePanel() {
  const s = getState();
  const projectInspect = s.world === "projects" && s.activeHotspot && (s.panel?.dock || !s.panel);
  if (projectInspect) {
    if (s.panel?.closing) return;
    if (s.panel?.dock) {
      beginProjectSidebarClose(() => returnToProjectGallery());
      return;
    }
    dockClosePending = false;
    afterDockClose = null;
    returnToProjectGallery();
    return;
  }
  setState({ panel: null });
}

/** Called when the project sidebar's close animation has finished. */
export function completeDockClose() {
  if (!dockClosePending) return;
  dockClosePending = false;
  const next = afterDockClose;
  afterDockClose = null;
  if (getState().panel?.closing && next) next();
  else if (getState().panel?.closing) setState({ panel: null, cameraBusy: false });
}

/**
 * Fly to a hotspot's inspection view. Project sidebars open only after the camera arrives.
 * About / Contact still dock on the way in. Skills and Experience keep details on the in-world screen.
 * A new selection made while a flight is running replaces it from wherever the camera currently is.
 */
export function inspectHotspot(hotspotOrId) {
  const h = typeof hotspotOrId === "string" ? getHotspot(hotspotOrId) : hotspotOrId;
  const s = getState();
  if (!h || s.transitioning || h.departmentId !== s.world) return;
  releaseLook();
  clearInput();
  dockClosePending = false;
  afterDockClose = null;

  if (s.activeHotspot === h.id && !stationRig.active && !s.panel?.closing) {
    if (usesDockedPanel(h)) setState({ panel: hotspotPanel(h), paused: false, dockFrame: defersSidebar(h) || s.dockFrame });
    return;
  }

  // Only record views the camera actually rested at; a flight being replaced never arrived.
  if (!stationRig.active) {
    const pose = readPose(stationRig);
    if (pose) viewHistory.push({ pose, hotspotId: s.activeHotspot, panel: s.panel?.dock && !s.panel.closing ? { ...s.panel, closing: false } : null });
  }

  const deferPanel = defersSidebar(h);
  setState({
    activeHotspot: h.id,
    cameraBusy: true,
    paused: false,
    viewDepth: viewHistory.length,
    panel: deferPanel ? null : hotspotPanel(h),
    dockFrame: deferPanel ? false : s.dockFrame,
  });

  const arrive = () => {
    if (getState().activeHotspot !== h.id) return;
    if (h.action) {
    setState({ cameraBusy: false });
    h.action();
    return;
  }
  setState({
    cameraBusy: false,
    panel: hotspotPanel(h),
    dockFrame: h.departmentId === "projects" && usesDockedPanel(h),
  });
};

  const started = flyTo(stationRig, {
    position: h.cameraPosition,
    lookAt: h.lookAt,
    pivot: DEPARTMENT_PIVOTS[h.departmentId] ?? null,
    instant: s.settings.reducedMotion,
    onArrive: arrive,
  });
  if (!started) arrive();
}

/** In-panel navigation (category tabs, project cards) moves the camera to the matching platform. */
export function inspectFor(type, key) {
  const h = findHotspotFor(type, key);
  if (h && h.departmentId === getState().world) {
    inspectHotspot(h);
    return true;
  }
  return false;
}

/** Restore the previous camera view. A project sidebar closes fully before the camera moves, then reopens only after arrival. */
export function goBackView() {
  const s = getState();
  if (s.transitioning || s.panel?.closing) return;
  if (!viewHistory.length) return;
  const run = () => {
    const current = getState();
    const prev = viewHistory.pop();
    if (!prev) return;
    setState({ activeHotspot: prev.hotspotId, viewDepth: viewHistory.length, cameraBusy: true, panel: null, dockFrame: false });
    const done = () => {
      const openPanel = prev.panel ? { ...prev.panel, closing: false } : null;
      setState({
        cameraBusy: false,
        panel: getState().activeHotspot === prev.hotspotId ? openPanel : null,
        dockFrame: Boolean(openPanel && openPanel.dock && getState().activeHotspot === prev.hotspotId),
      });
    };
    const started = flyTo(stationRig, {
      position: prev.pose.position,
      yaw: prev.pose.yaw,
      pitch: prev.pose.pitch,
      pivot: DEPARTMENT_PIVOTS[current.world] ?? null,
      instant: current.settings.reducedMotion,
      onArrive: done,
    });
    if (!started) done();
  };
  if (s.world === "projects" && s.panel?.dock) {
    beginProjectSidebarClose(run);
    return;
  }
  run();
}

/* ---------------- Overlays ---------------- */

export function openPanel(type, payload = {}) {
  releaseLook();
  clearInput();
  setState({ panel: { type, ...payload }, paused: false });
}

export function updatePanel(patch) {
  const { panel } = getState();
  if (panel) setState({ panel: { ...panel, ...patch } });
}

/** Leave a project inspect and fly back to the last gallery orbit pose. */
function returnToProjectGallery() {
  const s = getState();
  let gallery = null;
  while (viewHistory.length) {
    const prev = viewHistory.pop();
    if (!prev.hotspotId) {
      gallery = prev;
      break;
    }
  }
  setState({ panel: null, activeHotspot: null, viewDepth: viewHistory.length, cameraBusy: true, dockFrame: false });
  const layout = getLayout("projects");
  const [px, , pz] = layout.center;
  const pose = gallery?.pose;
  const position = pose?.position ?? [px, 1.92, pz + 5.5];
  const lookAt = [px, 1.28, pz];
  syncGalleryOrbitFromPose(position, [px, pz]);
  const done = () => setState({ cameraBusy: false });
  const started = flyTo(stationRig, {
    position,
    ...(pose ? { yaw: pose.yaw, pitch: pose.pitch } : { lookAt }),
    pivot: DEPARTMENT_PIVOTS.projects,
    instant: s.settings.reducedMotion,
    onArrive: done,
  });
  if (!started) done();
}

export function setPaused(paused) {
  if (paused) {
    releaseLook();
    clearInput();
  }
  setState({ paused });
  // Audio pause/resume is handled by useAmbientAudio watching `paused`.
}

export function resume() {
  dockClosePending = false;
  afterDockClose = null;
  setState({ paused: false, panel: null, dockFrame: false });
}

/* ---------------- Click navigation ---------------- */

/** Open a section panel from the menu, a portal, or a button. */
export function openSection(id, payload) {
  const s = getState();
  if (s.mode === "explore") {
    if (s.world === id) return;
    if (s.world === "hub") enterPortal(id);
    else enterDepartment(id);
    return;
  }
  openPanel(id, payload);
}

/** Open a project's detail view, remembering where the visitor came from for the Back button. */
export function openProject(projectId) {
  const { panel } = getState();
  const returnTo = panel && panel.type !== "projects" ? panel : panel?.returnTo ?? null;
  setState({ panel: { type: "projects", view: "detail", projectId, returnTo } });
}

/** Home: close everything and show the hub overview with the character. */
export function goHome() {
  const s = getState();
  dockClosePending = false;
  afterDockClose = null;
  setState({ panel: null, paused: false, activeHotspot: null, dockFrame: false });
  if (s.world !== "hub") returnToHub();
  else {
    cancelFlight(stationRig);
    setState({ cameraBusy: false });
    resetHubOrbit();
  }
}

export function startExplore() {
  const s = getState();
  if (s.mode === "explore" || s.transitioning) return;
  setState({ mode: "explore", panel: null, hoveredPortal: null });
  goTo("hub");
}

/** Registered by the 3D shell so Exit returns to the 2D route without a full reload. */
let leave3D = null;
export function bindLeave3D(fn) {
  leave3D = fn;
}

/** Leave 3D exploration and restore the 2D portfolio. Navbar visibility follows the `/` route. */
export function exitExplore() {
  releaseLook();
  clearInput();
  cancelFlight(stationRig);
  dockClosePending = false;
  afterDockClose = null;
  stopStationAudio();
  setState({
    mode: "guided",
    world: "hub",
    panel: null,
    activeHotspot: null,
    viewDepth: 0,
    cameraBusy: false,
    dockFrame: false,
    paused: false,
    focused: null,
    transitioning: false,
    hoveredPortal: null,
    hubRestore: false,
  });
  if (leave3D) leave3D();
}

/* ---------------- Browser history (Back / Forward, shareable links) ---------------- */

/** URL hash for the current view: "", "#projects", "#projects/8", … */
export function viewKey(s = getState()) {
  const p = s.panel;
  if (!p || p.dock) return "";
  if (p.type === "projects" && p.view === "detail") return `projects/${p.projectId}`;
  return p.type;
}

export function applyViewKey(key) {
  const detail = /^projects\/(\d+)$/.exec(key);
  let panel = null;
  if (detail) panel = { type: "projects", view: "detail", projectId: Number(detail[1]) };
  else if (["about", "projects", "skills", "experience", "contact", "settings"].includes(key)) panel = { type: key };
  setState({ panel, paused: false });
}

/* ---------------- Interactables ---------------- */

/** id -> { position:[x,y,z], radius, label, verb, color, onInteract } */
export const interactables = new Map();

let lastInteractAt = 0;

export function triggerFocused() {
  const s = getState();
  if (!s.focused || s.transitioning || s.cameraBusy || (s.panel && !s.panel.dock) || s.paused) return;
  const now = performance.now();
  if (now - lastInteractAt < 450) return;
  lastInteractAt = now;
  const hotspot = getHotspot(s.focused.id);
  if (hotspot && hotspot.departmentId === s.world) inspectHotspot(hotspot);
  else interactables.get(s.focused.id)?.onInteract?.();
}
