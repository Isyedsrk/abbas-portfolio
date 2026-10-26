import { isGameplayActive, useStore } from "../store";

/** Touch hint only. Movement is drag-to-look; the joystick and rise arrows are not shown. */
export default function TouchControls() {
  const isTouch = useStore((s) => s.isTouch);
  const active = useStore((s) => isGameplayActive(s));

  if (!isTouch || !active) return null;

  return (
    <div className="sv-touch">
      <p className="sv-touch__hint">Drag anywhere to look · tap the prompt to interact</p>
    </div>
  );
}
