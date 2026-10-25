import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { FONTS, deckTexture, geo, gridGlowTexture, mat } from "./assets";
import { useInteractable } from "./InteractionManager";
import { getState, useStore } from "../store";
import sydevMark from "../../components/img/sydev-mark.png";

/** Interactive desk console with an angled holo screen. */
export function Console({ id, position, rotY = 0, color, label, verb = "Use", title, onInteract, radius = 3 }) {
  const fx = Math.sin(rotY);
  const fz = Math.cos(rotY);
  useInteractable({
    id,
    position: [position[0] + fx * 0.6, 1.2, position[2] + fz * 0.6],
    radius,
    label,
    verb,
    color,
    onInteract,
  });
  const focused = useStore((s) => s.focused?.id === id);

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={geo.box()} material={mat.hull()} position={[0, 0.5, 0]} scale={[1.8, 1, 0.8]} />
      <mesh geometry={geo.box()} material={mat.trim()} position={[0, 1.02, 0.05]} scale={[1.9, 0.06, 0.9]} />
      <mesh geometry={geo.box()} material={mat.neon(color)} position={[0, 0.55, 0.41]} scale={[1.6, 0.025, 0.02]} />
      <group position={[0, 1.55, -0.1]} rotation={[-0.35, 0, 0]}>
        <mesh geometry={geo.plane()} material={mat.holo(color, focused ? 0.32 : 0.16)} scale={[1.6, 0.9, 1]} />
        <mesh geometry={geo.plane()} material={mat.neon(color)} position={[0, -0.46, 0]} scale={[1.6, 0.02, 1]} />
        <Text font={FONTS.display} fontSize={0.11} color="#eaf6ff" maxWidth={1.4} textAlign="center" anchorX="center" anchorY="middle" position={[0, 0.08, 0.01]}>
          {(title ?? label).toUpperCase()}
        </Text>
        <Text font={FONTS.body} fontSize={0.09} color={color} anchorX="center" anchorY="middle" position={[0, -0.25, 0.01]} letterSpacing={0.1}>
          {focused ? "PRESS E" : "APPROACH"}
        </Text>
      </group>
      <mesh geometry={geo.plane()} material={mat.glow(color, 0.4)} position={[0, 0.02, 0.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.4, 3.4, 1]} />
    </group>
  );
}

/** Slowly spinning holographic emblem (wireframe icosahedron + rings). */
export function HoloCore({ position = [0, 0, 0], color = "#22d3ee", scale = 1 }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (getState().settings.reducedMotion || !ref.current) return;
    ref.current.rotation.y += dt * 0.35;
    ref.current.children[1].rotation.x += dt * 0.4;
  });
  return (
    <group position={position} scale={scale}>
      <group ref={ref}>
        <mesh geometry={geo.ico()} material={mat.wire(color, 0.55)} />
        <mesh geometry={geo.torus()} material={mat.neon(color)} scale={1.35} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={geo.sphere()} material={mat.holo(color, 0.12)} scale={0.8} />
      </group>
      <mesh geometry={geo.plane()} material={mat.glow(color, 0.55)} scale={[3.2, 3.2, 1]} />
    </group>
  );
}

/** Rectangular department room: deck, walls with a window band, ceiling light strips. */
export function RoomShell({ layout }) {
  const [w, d] = layout.size;
  const h = layout.height;
  const color = layout.color;
  const winBottom = 1.4;
  const winTop = 5.0;
  const mullions = Math.round(d / 3);
  const [deckMap, gridMap] = useMemo(() => {
    const a = deckTexture(1).clone();
    const b = gridGlowTexture(1).clone();
    a.repeat.set(w / 3, d / 3);
    b.repeat.set(w / 2, d / 2);
    return [a, b];
  }, [w, d]);
  useEffect(
    () => () => {
      deckMap.dispose();
      gridMap.dispose();
    },
    [deckMap, gridMap]
  );

  return (
    <group>
      {/* Deck */}
      <mesh geometry={geo.plane()} rotation={[-Math.PI / 2, 0, 0]} scale={[w, d, 1]} receiveShadow={false}>
        <meshStandardMaterial
          color="#1a2029"
          metalness={0.65}
          roughness={0.42}
          map={deckMap}
          emissive={color}
          emissiveMap={gridMap}
          emissiveIntensity={0.35}
        />
      </mesh>
      {/* Ceiling */}
      <mesh geometry={geo.plane()} material={mat.ceiling()} rotation={[Math.PI / 2, 0, 0]} position={[0, h, 0]} scale={[w, d, 1]} />
      {[-w / 4, w / 4].map((x) => (
        <mesh key={x} geometry={geo.box()} material={mat.neon("#5fa9c0")} position={[x, h - 0.05, 0]} scale={[0.08, 0.03, d * 0.86]} />
      ))}

      {/* Front & back walls */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, h / 2, (s * d) / 2]}>
          <mesh geometry={geo.box()} material={mat.wall()} scale={[w, h, 0.3]} />
          {[-0.25, 0.25].map((f) => (
            <mesh key={f} geometry={geo.box()} material={mat.trim()} position={[f * w, 0, -s * 0.16]} scale={[0.25, h, 0.06]} />
          ))}
          <mesh geometry={geo.box()} material={mat.neon(color)} position={[0, -h / 2 + 0.25, -s * 0.16]} scale={[w * 0.96, 0.04, 0.02]} />
        </group>
      ))}

      {/* Side walls with an open window band and mullions */}
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * w) / 2, 0, 0]}>
          <mesh geometry={geo.box()} material={mat.wall()} position={[0, winBottom / 2, 0]} scale={[0.3, winBottom, d]} />
          <mesh geometry={geo.box()} material={mat.wall()} position={[0, (winTop + h) / 2, 0]} scale={[0.3, h - winTop, d]} />
          <mesh geometry={geo.box()} material={mat.neon(color)} position={[-s * 0.16, winBottom, 0]} scale={[0.02, 0.035, d * 0.98]} />
          <mesh geometry={geo.box()} material={mat.neon(color)} position={[-s * 0.16, winTop, 0]} scale={[0.02, 0.035, d * 0.98]} />
          <mesh geometry={geo.plane()} material={mat.glass()} position={[0, (winBottom + winTop) / 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[d, winTop - winBottom, 1]} />
          {Array.from({ length: mullions + 1 }, (_, i) => (
            <mesh key={i} geometry={geo.box()} material={mat.trim()} position={[0, (winBottom + winTop) / 2, -d / 2 + (i * d) / mullions]} scale={[0.35, winTop - winBottom, 0.22]} />
          ))}
        </group>
      ))}
    </group>
  );
}

const MARK_DEPTS = new Set(["projects", "skills", "experience"]);

/** Isolated SD monogram from the existing SYDEV icon asset. */
export function SydevMark({ size = 0.52 }) {
  const tex = useTexture(sydevMark);
  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
  }, [tex]);
  const img = tex.image;
  const aspect = img && img.height ? img.width / img.height : 640 / 862;
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [tex]
  );
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={geo.plane()} material={material} scale={[size * aspect, size, 1]} />;
}

/** Department name sign on the far wall. Projects / Skills / Experience use the SD monogram. */
export function WallSign({ layout, title, subtitle }) {
  const [, d] = layout.size;
  const showMark = MARK_DEPTS.has(layout.id);
  return (
    <group position={[0, showMark ? 5.15 : 5.7, -d / 2 + 0.2]}>
      {showMark ? (
        <group position={[0, 0.86, 0]}>
          <Suspense fallback={null}>
            <SydevMark />
          </Suspense>
        </group>
      ) : null}
      <Text font={FONTS.display} fontSize={0.62} letterSpacing={0.1} color={layout.color} anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
        {title}
      </Text>
      {subtitle ? (
        <Text font={FONTS.body} fontSize={0.26} letterSpacing={0.16} color="#d6ecff" fillOpacity={0.8} position={[0, -0.58, 0]} anchorX="center" anchorY="middle">
          {subtitle}
        </Text>
      ) : null}
    </group>
  );
}
