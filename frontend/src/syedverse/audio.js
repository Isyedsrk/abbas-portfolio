/**
 * Hub / department ambient and portal transition audio.
 * One track at a time — portal entry replaces ambient, ambient resumes after the fade.
 */
const HUB_SRC = "/Sounds/hub-department.mp3";
const PORTAL_SRC = "/Sounds/portal-entry.mp3";

const HUB_VOL = 0.42;
const PORTAL_VOL = 0.55;
const FADE_MS = 320;

function makeTrack(src, { loop }) {
  const el = new Audio(src);
  el.loop = loop;
  el.preload = "auto";
  el.volume = 0;
  return el;
}

let hub = null;
let portal = null;
let active = "off"; // off | hub | portal
let muted = false;
let gamePaused = false;
let unlocked = false;
let fadeToken = 0;

function ensure() {
  if (hub && portal) return;
  hub = makeTrack(HUB_SRC, { loop: true });
  portal = makeTrack(PORTAL_SRC, { loop: true });
}

function audible() {
  return unlocked && !muted && !gamePaused;
}

function clearFade() {
  fadeToken += 1;
}

function fade(el, to, ms = FADE_MS) {
  const token = ++fadeToken;
  const from = el.volume;
  if (ms <= 0 || Math.abs(from - to) < 0.01) {
    el.volume = to;
    if (to <= 0.001 && !el.paused) el.pause();
    return Promise.resolve();
  }
  const started = performance.now();
  return new Promise((resolve) => {
    const step = (now) => {
      if (token !== fadeToken) {
        resolve();
        return;
      }
      const t = Math.min(1, (now - started) / ms);
      el.volume = from + (to - from) * t;
      if (t < 1) {
        requestAnimationFrame(step);
        return;
      }
      if (to <= 0.001 && !el.paused) el.pause();
      resolve();
    };
    requestAnimationFrame(step);
  });
}

async function playEl(el, volume) {
  ensure();
  try {
    if (el.paused) {
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.then === "function") await p;
    }
  } catch {
    /* autoplay blocked until unlock */
    return false;
  }
  if (!audible()) {
    el.volume = 0;
    el.pause();
    return false;
  }
  await fade(el, volume);
  return true;
}

async function stopEl(el) {
  if (!el || el.paused && el.volume <= 0.001) return;
  await fade(el, 0);
  if (!el.paused) {
    el.pause();
    try {
      el.currentTime = 0;
    } catch {
      /* ignore */
    }
  }
}

/** Browser gesture unlock — call from a pointer/key handler once. */
export async function unlockAudio() {
  ensure();
  if (unlocked) return true;
  try {
    hub.volume = 0;
    portal.volume = 0;
    await hub.play();
    hub.pause();
    hub.currentTime = 0;
    await portal.play();
    portal.pause();
    portal.currentTime = 0;
    unlocked = true;
    return true;
  } catch {
    return false;
  }
}

export function setAudioMuted(next) {
  muted = Boolean(next);
  ensure();
  if (muted || gamePaused) {
    clearFade();
    if (hub && !hub.paused) hub.pause();
    if (portal && !portal.paused) portal.pause();
    return;
  }
  if (active === "hub") playHubAmbient();
  else if (active === "portal") playPortalEntry();
}

export function setAudioGamePaused(next) {
  gamePaused = Boolean(next);
  ensure();
  if (gamePaused) {
    clearFade();
    if (hub && !hub.paused) hub.pause();
    if (portal && !portal.paused) portal.pause();
    return;
  }
  if (!audible()) return;
  if (active === "hub") playHubAmbient();
  else if (active === "portal") playPortalEntry();
}

/** Looping ambient for the Hub and for settled department rooms. */
export async function playHubAmbient() {
  ensure();
  if (active === "hub" && hub && !hub.paused && audible()) return;
  active = "hub";
  clearFade();
  await stopEl(portal);
  if (!audible()) return;
  await playEl(hub, HUB_VOL);
}

/** Portal approach / exit transition — replaces ambient until the fade settles. */
export async function playPortalEntry() {
  ensure();
  if (active === "portal" && portal && !portal.paused && audible()) return;
  active = "portal";
  clearFade();
  await stopEl(hub);
  if (!audible()) return;
  await playEl(portal, PORTAL_VOL);
}

export async function stopStationAudio() {
  active = "off";
  clearFade();
  ensure();
  await Promise.all([stopEl(hub), stopEl(portal)]);
}

export function isPortalAudioActive() {
  return active === "portal";
}

export function getAudioPhase() {
  return active;
}
