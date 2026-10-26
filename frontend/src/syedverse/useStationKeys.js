import { useEffect } from "react";
import { getState, hasModalPanel } from "./store";
import { clearInput, input, isMoveCode, isTypingTarget } from "./input";
import {
  closePanel,
  goBackView,
  handlePointerLockChange,
  releaseLook,
  returnToHub,
  setPaused,
  triggerFocused,
  unlockedRecently,
} from "./actions";

const inPanel = (target) => Boolean(target?.closest?.(".sv-panel, .sv-hud, .sv-exhibit"));
const isInWorldInspect = (s) => (s.world === "skills" || s.world === "experience") && Boolean(s.activeHotspot);

/**
 * Keyboard + focus handling for the station. Esc always closes the top overlay; shortcut keys only
 * apply in explore mode, and movement keys are optional there (everything is reachable by mouse).
 */
export default function useStationKeys() {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingTarget(e.target)) return;
      const s = getState();

      if (e.code === "Escape") {
        if (unlockedRecently()) return;
        if (s.panel || (s.world === "projects" && s.activeHotspot)) closePanel();
        else if (isInWorldInspect(s)) goBackView();
        else if (s.mode === "explore") setPaused(!s.paused);
        return;
      }
      if (s.mode !== "explore") return;
      const modal = hasModalPanel(s);

      if (e.code === "KeyE" && !e.repeat) {
        triggerFocused();
        return;
      }
      if (e.code === "KeyB" && !e.repeat && !modal && !s.paused) {
        goBackView();
        return;
      }
      if (e.code === "KeyH" && !e.repeat && !modal && !s.paused && s.world !== "hub") {
        returnToHub();
        return;
      }
      if (isMoveCode(e.code) && !modal && !s.paused && !inPanel(e.target)) {
        // Only hijack movement keys when nothing modal is open (so buttons/scroll keep working there).
        input.keys.add(e.code);
        if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
      }
    };
    const onKeyUp = (e) => input.keys.delete(e.code);
    const stop = () => clearInput();
    const onVisibility = () => {
      if (document.hidden) clearInput();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerlockchange", handlePointerLockChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      releaseLook();
      clearInput();
    };
  }, []);
}
