/**
 * Mutable, per-frame input state. Kept outside React so reading it every frame never triggers renders.
 */
export const input = {
  keys: new Set(),
  lookDX: 0,
  lookDY: 0,
  joyX: 0,
  joyY: 0,
  rise: 0,
  /** Set while a pointer drag is orbiting the hub, so a portal click does not also fire. */
  pointerDragged: false,
  /** Pointer is over an in-world exhibit screen — scroll that UI, do not orbit the camera. */
  overExhibit: false,
  /** Active exhibit screen wheel handler, if any. */
  exhibitWheel: null,
};

const MOVE_CODES = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Space", "KeyC", "ShiftLeft", "ShiftRight", "KeyJ", "KeyL",
]);

export const isMoveCode = (code) => MOVE_CODES.has(code);

export function clearInput() {
  input.keys.clear();
  input.lookDX = 0;
  input.lookDY = 0;
  input.joyX = 0;
  input.joyY = 0;
  input.rise = 0;
  input.pointerDragged = false;
  input.overExhibit = false;
}

export function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}
