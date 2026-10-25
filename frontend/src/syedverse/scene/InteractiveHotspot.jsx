import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { geo } from "./assets";
import { input } from "../input";
import { getState, useStore } from "../store";

const CLICK_SLOP = 6;

/**
 * Clickable inspection marker. A small pulsing ring in front of a platform;
 * clicking it hands the hotspot to `onSelect` (which drives the camera).
 */
export default function InteractiveHotspot({ hotspot, color = "#22d3ee", active = false, disabled = false, onSelect }) {
  const { gl } = useThree();
  const ring = useRef();
  const dot = useRef();
  const [hovered, setHovered] = useState(false);
  const covered = useStore((s) => Boolean((s.panel && !s.panel.dock) || s.paused || s.transitioning));

  const mats = useMemo(() => {
    const base = new THREE.Color(color);
    const make = (opacity) =>
      new THREE.MeshBasicMaterial({ color: base, transparent: true, opacity, depthWrite: false, toneMapped: false });
    return {
      ring: make(0.85),
      halo: make(0.25),
      dot: new THREE.MeshBasicMaterial({ color: base.clone().lerp(new THREE.Color("#ffffff"), 0.55), toneMapped: false }),
      hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    };
  }, [color]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useEffect(() => {
    if (!hovered) return undefined;
    gl.domElement.style.cursor = "pointer";
    return () => {
      gl.domElement.style.cursor = "";
    };
  }, [gl, hovered]);

  useEffect(() => {
    if (disabled || covered) setHovered(false);
  }, [disabled, covered]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const still = getState().settings.reducedMotion;
    const pulse = still ? 0 : (Math.sin(t * 3.2) + 1) / 2;
    const emphasis = hovered || active ? 1 : 0;
    if (ring.current) ring.current.scale.setScalar(0.2 + emphasis * 0.05 + pulse * 0.03);
    if (dot.current) dot.current.scale.setScalar(0.06 + emphasis * 0.02);
    mats.halo.opacity = 0.12 + (1 - pulse) * 0.22 + emphasis * 0.15;
    mats.ring.opacity = active ? 1 : 0.65 + emphasis * 0.3;
  });

  const interactive = !disabled && !covered;

  return (
    <group position={hotspot.position}>
      <Billboard>
        <mesh ref={ring} geometry={geo.ring(1, 0.12)} material={mats.ring} />
        <mesh geometry={geo.circle()} material={mats.halo} scale={0.34} />
        <mesh ref={dot} geometry={geo.sphere()} material={mats.dot} />
      </Billboard>
      <mesh
        geometry={geo.sphere()}
        material={mats.hit}
        scale={0.7}
        onPointerOver={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (!interactive || input.pointerDragged || e.delta > CLICK_SLOP) return;
          onSelect?.(hotspot);
        }}
      />
    </group>
  );
}
