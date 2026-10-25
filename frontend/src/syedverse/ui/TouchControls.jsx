import { useRef } from "react";
import { input } from "../input";
import { isGameplayActive, useStore } from "../store";

const RADIUS = 48;

export default function TouchControls() {
  const isTouch = useStore((s) => s.isTouch);
  const active = useStore((s) => isGameplayActive(s));
  const knob = useRef(null);
  const origin = useRef(null);

  if (!isTouch || !active) return null;

  const setKnob = (dx, dy) => {
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const onDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    origin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    onMove(e);
  };
  const onMove = (e) => {
    if (!origin.current || origin.current.id !== e.pointerId) return;
    let dx = e.clientX - origin.current.x;
    let dy = e.clientY - origin.current.y;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    setKnob(dx, dy);
    input.joyX = dx / RADIUS;
    input.joyY = -dy / RADIUS;
  };
  const onUp = () => {
    origin.current = null;
    setKnob(0, 0);
    input.joyX = 0;
    input.joyY = 0;
  };

  const hold = (value) => ({
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      input.rise = value;
    },
    onPointerUp: () => (input.rise = 0),
    onPointerCancel: () => (input.rise = 0),
  });

  return (
    <div className="sv-touch">
      <div className="sv-joy" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} role="application" aria-label="Movement joystick">
        <div className="sv-joy__knob" ref={knob} />
      </div>
      <div className="sv-touch__rise">
        <button type="button" className="sv-btn sv-btn--small" aria-label="Rise" {...hold(1)}>
          ▲
        </button>
        <button type="button" className="sv-btn sv-btn--small" aria-label="Descend" {...hold(-1)}>
          ▼
        </button>
      </div>
      <p className="sv-touch__hint">Drag anywhere to look · tap the prompt to interact</p>
    </div>
  );
}
