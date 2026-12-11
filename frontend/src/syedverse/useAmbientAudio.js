import { useEffect } from "react";
import {
  isPortalAudioActive,
  playHubAmbient,
  setAudioGamePaused,
  setAudioMuted,
  stopStationAudio,
  unlockAudio,
} from "./audio";
import { getState, useStore } from "./store";

/**
 * Keeps ambient audio in sync with explore lifecycle: unlock on first input,
 * mute/pause from settings, hub loop when settled, silence when leaving 3D.
 * Portal entry / exit cues are triggered from actions.js at transition points.
 */
export default function useAmbientAudio(sceneReady) {
  const mode = useStore((s) => s.mode);
  const world = useStore((s) => s.world);
  const transitioning = useStore((s) => s.transitioning);
  const cameraBusy = useStore((s) => s.cameraBusy);
  const paused = useStore((s) => s.paused);
  const sound = useStore((s) => s.settings.sound !== false);

  useEffect(() => {
    setAudioMuted(!sound);
  }, [sound]);

  useEffect(() => {
    setAudioGamePaused(paused);
  }, [paused]);

  useEffect(() => {
    if (!sceneReady || mode !== "explore") return undefined;
    const unlock = () => {
      unlockAudio().then((ok) => {
        if (!ok) return;
        const s = getState();
        if (s.mode === "explore" && !s.transitioning && !s.cameraBusy && !isPortalAudioActive()) {
          playHubAmbient();
        }
      });
    };
    window.addEventListener("pointerdown", unlock, { once: true, capture: true });
    window.addEventListener("keydown", unlock, { once: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, [sceneReady, mode]);

  useEffect(() => {
    if (!sceneReady || mode !== "explore") {
      stopStationAudio();
      return undefined;
    }
    // Only restore ambient when settled — never interrupt an active portal cue.
    if (!transitioning && !cameraBusy && !paused && sound && !isPortalAudioActive()) {
      playHubAmbient();
    }
    return undefined;
  }, [sceneReady, mode, world, transitioning, cameraBusy, paused, sound]);

  useEffect(() => () => {
    stopStationAudio();
  }, []);
}
