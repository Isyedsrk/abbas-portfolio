import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Environment, Lightformer, Stars } from "@react-three/drei";
import { PALETTE, geo, mat } from "./assets";
import CentralHub from "./CentralHub";
import FreeFlyCamera from "./FreeFlyCamera";
import CameraTransitionController from "./CameraTransitionController";
import InteractionManager from "./InteractionManager";
import AboutRoom from "./rooms/AboutRoom";
import ProjectsRoom from "./rooms/ProjectsRoom";
import SkillsRoom from "./rooms/SkillsRoom";
import ExperienceRoom from "./rooms/ExperienceRoom";
import ContactRoom from "./rooms/ContactRoom";
import { useStore } from "../store";

const ROOMS = {
  hub: CentralHub,
  about: AboutRoom,
  projects: ProjectsRoom,
  skills: SkillsRoom,
  experience: ExperienceRoom,
  contact: ContactRoom,
};

function Planet() {
  return (
    <group position={[-70, 18, -150]}>
      <mesh geometry={geo.sphere()} scale={34}>
        <meshStandardMaterial color="#0B141D" emissive="#111E29" roughness={0.92} metalness={0.05} fog={false} />
      </mesh>
      <Billboard>
        <mesh geometry={geo.plane()} material={mat.glow(PALETTE.accent, 0.12)} scale={[80, 80, 1]} />
      </Billboard>
    </group>
  );
}

function Backdrop({ quality, reduce, hub }) {
  return (
    <>
      <color attach="background" args={[PALETTE.bg]} />
      {hub ? null : <fog attach="fog" args={[PALETTE.bg, 36, 150]} />}
      {hub ? null : (
        <>
          <Stars radius={180} depth={60} count={quality === "high" ? 2800 : 1200} factor={3.2} saturation={0} fade speed={reduce ? 0 : 0.25} />
          <Planet />
        </>
      )}
    </>
  );
}

/** Reflection source for metallic surfaces, built from local light cards (no HDR download). */
function StationEnvironment() {
  return (
    <Environment resolution={64} frames={1}>
      <Lightformer form="ring" intensity={0.7} color={PALETTE.accent} position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={8} />
      <Lightformer intensity={0.55} color={PALETTE.steel} position={[0, 4, -12]} scale={[18, 4, 1]} />
      <Lightformer intensity={0.35} color={PALETTE.text} position={[0, 9, 8]} scale={[14, 3, 1]} />
    </Environment>
  );
}

/** Fires once the current room's suspended assets (fonts, textures) are ready and a frame has rendered. */
function ReadySignal({ onReady }) {
  const fired = useRef(false);
  useFrame(() => {
    if (!fired.current) {
      fired.current = true;
      onReady?.();
    }
  });
  return null;
}

export default function SpaceStation({ onReady }) {
  const world = useStore((s) => s.world);
  const quality = useStore((s) => s.settings.quality);
  const reduce = useStore((s) => s.settings.reducedMotion);
  const Room = ROOMS[world] ?? CentralHub;

  return (
    <>
      <Backdrop quality={quality} reduce={reduce} hub={world === "hub"} />
      <ambientLight intensity={0.55} color={PALETTE.muted} />
      <hemisphereLight args={[PALETTE.steel, PALETTE.bg, 0.38]} />
      <directionalLight position={[12, 22, 14]} intensity={1.15} color={PALETTE.text} />
      <directionalLight position={[-14, 8, -6]} intensity={0.22} color={PALETTE.accent} />
      <Suspense fallback={null}>
        <StationEnvironment />
      </Suspense>
      <Suspense fallback={null}>
        <Room key={world} />
        <ReadySignal onReady={onReady} />
      </Suspense>
      <CameraTransitionController />
      <FreeFlyCamera />
      <InteractionManager />
    </>
  );
}
