import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { getState, setState } from "../store";
import { interactables } from "../actions";

const FACING_THRESHOLD = 0.35;

/**
 * Register an interactable while the component is mounted.
 * `onInteract` may change between renders; the latest one is always used.
 */
export function useInteractable({ id, position, radius = 3.2, label, verb = "Interact", color, onInteract }) {
  const handler = useRef(onInteract);
  handler.current = onInteract;
  const [x, y, z] = position;

  useEffect(() => {
    interactables.set(id, {
      position: [x, y, z],
      radius,
      label,
      verb,
      color,
      onInteract: () => handler.current?.(),
    });
    return () => {
      interactables.delete(id);
      if (getState().focused?.id === id) setState({ focused: null });
    };
  }, [id, x, y, z, radius, label, verb, color]);
}

export default function InteractionManager() {
  const { camera } = useThree();
  const current = useRef(null);

  useFrame(() => {
    const s = getState();
    let best = null;
    let bestScore = Infinity;

    if (s.mode === "explore" && !s.transitioning && !s.panel && !s.paused) {
      const fx = -Math.sin(camera.rotation.y);
      const fz = -Math.cos(camera.rotation.y);
      for (const [id, it] of interactables) {
        const dx = it.position[0] - camera.position.x;
        const dz = it.position[2] - camera.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > it.radius) continue;
        const facing = dist < 0.8 ? 1 : (dx * fx + dz * fz) / dist;
        if (facing < FACING_THRESHOLD) continue;
        // Prefer what you're looking at, then what's closest.
        const score = dist * (1.6 - facing);
        if (score < bestScore) {
          bestScore = score;
          best = id;
        }
      }
    }

    if (best !== current.current) {
      current.current = best;
      const it = best ? interactables.get(best) : null;
      setState({ focused: it ? { id: best, label: it.label, verb: it.verb, color: it.color } : null });
    }
  });

  return null;
}
