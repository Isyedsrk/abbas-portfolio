import { useSyncExternalStore } from "react";
import { EMPTY_PROJECT_FILTER } from "../data/portfolio";

const SETTINGS_KEY = "syedverse_settings_v1";
const VISITED_KEY = "syedverse_visited_v1";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const isCoarsePointer =
  typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

const defaultSettings = {
  quality: isCoarsePointer ? "low" : "high",
  sensitivity: 1,
  invertY: false,
  showControls: true,
  sound: true,
  reducedMotion: Boolean(prefersReducedMotion),
};

let state = {
  /**
   * 2D portfolio lives on `/` and never uses this store.
   * On `/explore`, mode is "explore" (3D hub when world === "hub", department view otherwise).
   * "guided" is only a reset value after leaving 3D.
   */
  mode: "guided",
  /** Department id whose portal is highlighted (pointer over the portal or its menu item). */
  hoveredPortal: null,
  world: "hub",
  /** Where the camera should appear after the next world change: { pos:[x,y,z], yaw } */
  spawn: null,
  spawnNonce: 0,
  transitioning: false,
  /** True while fading back to the Hub so the overview pose is applied, not the department close-up. */
  hubRestore: false,
  /** Open detail panel. `panel.dock` marks a side panel that keeps the 3D view interactive. */
  panel: null,
  /** Hotspot the camera is at (or flying to) in the current department. */
  activeHotspot: null,
  /** Number of camera views the Back button can return to. */
  viewDepth: 0,
  /** A scripted camera flight is running. */
  cameraBusy: false,
  /** Keep the inspect framing while a project sidebar is opening, open, or closing. */
  dockFrame: false,
  paused: false,
  pointerLocked: false,
  focused: null,
  visited: (() => {
    try {
      return JSON.parse(sessionStorage.getItem(VISITED_KEY)) ?? [];
    } catch {
      return [];
    }
  })(),
  settings: readJSON(SETTINGS_KEY, defaultSettings),
  projectFilter: EMPTY_PROJECT_FILTER,
  isTouch: Boolean(isCoarsePointer),
  toast: null,
};

const listeners = new Set();

export function getState() {
  return state;
}

export function setState(partial) {
  const next = typeof partial === "function" ? partial(state) : partial;
  let changed = false;
  for (const k in next) {
    if (!Object.is(state[k], next[k])) {
      changed = true;
      break;
    }
  }
  if (!changed) return;
  state = { ...state, ...next };
  if ("settings" in next) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
    } catch {
      /* storage unavailable */
    }
  }
  if ("visited" in next) {
    try {
      sessionStorage.setItem(VISITED_KEY, JSON.stringify(state.visited));
    } catch {
      /* storage unavailable */
    }
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export const updateSettings = (patch) => setState((s) => ({ settings: { ...s.settings, ...patch } }));

/** A panel that covers the scene (docked side panels leave the 3D view usable). */
export const hasModalPanel = (s = state) => Boolean(s.panel && !s.panel.dock);

/** True when the camera should accept movement / look input. */
export const isGameplayActive = (s = state) =>
  s.mode === "explore" &&
  !s.paused &&
  !hasModalPanel(s) &&
  !s.transitioning &&
  !s.cameraBusy;
