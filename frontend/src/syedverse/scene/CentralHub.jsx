import { Suspense, useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTE, deckTexture, geo, hubFloorGlowTexture, mat } from "./assets";
import Portal from "./Portal";
import DeveloperCharacter from "./DeveloperCharacter";
import { SydevMark } from "./props";
import { HUB_PIVOT, HUB_RADIUS, hubPortals } from "../layouts";
import { enterPortal, openSection } from "../actions";
import { getState, useStore } from "../store";

/** Circular stand under the hub character. The SD mark is half this diameter. */
const HUB_PODIUM_R = 1.25;
const HUB_PODIUM_H = 0.18;

const WALL_LOW = 1.55;
const WALL_HIGH = 6.6;
const CEILING = 9.6;
const PILLARS = 8;

function HubShell() {
  const floorMat = useMemo(() => {
    const deck = deckTexture(1).clone();
    deck.repeat.set(10, 10);
    return new THREE.MeshStandardMaterial({
      color: PALETTE.surface,
      map: deck,
      metalness: 0.62,
      roughness: 0.48,
      emissive: PALETTE.accent,
      emissiveMap: hubFloorGlowTexture(),
      emissiveIntensity: 0.16,
    });
  }, []);

  const wallMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: PALETTE.surface2, metalness: 0.55, roughness: 0.52, side: THREE.BackSide }),
    []
  );
  useEffect(
    () => () => {
      floorMat.map?.dispose();
      floorMat.dispose();
      wallMat.dispose();
    },
    [floorMat, wallMat]
  );

  const pillars = useMemo(
    () =>
      Array.from({ length: PILLARS }, (_, i) => {
        const a = (i / PILLARS) * Math.PI * 2 + Math.PI / PILLARS;
        return { a, x: Math.sin(a) * (HUB_RADIUS - 0.35), z: Math.cos(a) * (HUB_RADIUS - 0.35) };
      }),
    []
  );

  return (
    <group>
      <mesh geometry={geo.circle()} material={floorMat} rotation={[-Math.PI / 2, 0, 0]} scale={HUB_RADIUS} />

      <mesh material={wallMat} position={[0, WALL_LOW / 2, 0]}>
        <cylinderGeometry args={[HUB_RADIUS, HUB_RADIUS, WALL_LOW, 64, 1, true]} />
      </mesh>
      <mesh material={wallMat} position={[0, (WALL_HIGH + CEILING) / 2, 0]}>
        <cylinderGeometry args={[HUB_RADIUS, HUB_RADIUS, CEILING - WALL_HIGH, 64, 1, true]} />
      </mesh>
      <mesh material={mat.glass()} position={[0, (WALL_LOW + WALL_HIGH) / 2, 0]}>
        <cylinderGeometry args={[HUB_RADIUS + 0.15, HUB_RADIUS + 0.15, WALL_HIGH - WALL_LOW, 64, 1, true]} />
      </mesh>

      {pillars.map((p) => (
        <mesh key={p.a} geometry={geo.box()} material={mat.hull()} position={[p.x, CEILING / 2, p.z]} rotation={[0, p.a, 0]} scale={[0.42, CEILING, 0.42]} />
      ))}

      <mesh material={mat.hullDark()} position={[0, CEILING, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.5, HUB_RADIUS + 0.4, 64, 1]} />
      </mesh>
      <mesh geometry={geo.ring(5.55, 0.02)} material={mat.trim()} position={[0, CEILING - 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

function HubPodium() {
  return (
    <group position={[HUB_PIVOT[0], 0, HUB_PIVOT[1]]}>
      <mesh geometry={geo.cylinder()} material={mat.hull()} position={[0, HUB_PODIUM_H / 2, 0]} scale={[HUB_PODIUM_R, HUB_PODIUM_H, HUB_PODIUM_R]} />
      <mesh geometry={geo.circle()} material={mat.hullDark()} rotation={[-Math.PI / 2, 0, 0]} position={[0, HUB_PODIUM_H + 0.002, 0]} scale={HUB_PODIUM_R} />
      <mesh geometry={geo.torus()} material={mat.neon(PALETTE.accent)} position={[0, HUB_PODIUM_H + 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} scale={HUB_PODIUM_R} />
      <Suspense fallback={null}>
        <group position={[0, HUB_PODIUM_H + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <SydevMark size={HUB_PODIUM_R} />
        </group>
      </Suspense>
    </group>
  );
}

/** Suited developer, hub only. Yaw follows the camera so his back stays toward the visitor. */
function HubCharacter() {
  const world = useStore((s) => s.world);
  if (world !== "hub") return null;
  return <DeveloperCharacter position={[HUB_PIVOT[0], HUB_PODIUM_H, HUB_PIVOT[1]]} scale={0.6} followCamera="hub" />;
}

/** Guided visitors get the 2D panel; explorers fly up to the portal and step through. */
function activatePortal(id) {
  if (getState().mode === "explore") enterPortal(id);
  else openSection(id);
}

export default function CentralHub() {
  const { size } = useThree();
  const compact = size.width < 820;

  return (
    <group>
      <HubShell />
      <HubPodium />
      <HubCharacter />
      {hubPortals.map((p) => (
        <Portal
          key={p.id}
          id={`portal-${p.id}`}
          deptId={p.id}
          position={p.position}
          rotY={p.rotY}
          color={p.color}
          label={p.portalLabel}
          size={compact ? 0.8 : 0.92}
          onEnter={() => enterPortal(p.id)}
          onClick={() => activatePortal(p.id)}
        />
      ))}
    </group>
  );
}
