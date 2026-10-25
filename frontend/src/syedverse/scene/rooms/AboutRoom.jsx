import { Suspense } from "react";
import { useTexture } from "@react-three/drei";
import DepartmentRoom from "./DepartmentRoom";
import HoloPanel from "../HoloPanel";
import { Console } from "../props";
import { geo, mat } from "../assets";
import { useInteractable } from "../InteractionManager";
import { LAYOUTS } from "../../layouts";
import { inspectHotspot } from "../../actions";
import { education, experience, profile } from "../../../data/portfolio";
import SafeBoundary from "../../SafeBoundary";

const layout = LAYOUTS.about;
const COLOR = layout.color;

function PortraitImage() {
  const tex = useTexture(profile.photo);
  const img = tex.image;
  const aspect = img && img.height ? img.width / img.height : 0.8;
  const h = 2.1;
  return (
    <mesh geometry={geo.plane()} scale={[h * aspect, h, 1]}>
      <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={0.92} />
    </mesh>
  );
}

function Portrait({ position }) {
  useInteractable({
    id: "about-dossier",
    position: [position[0], 1.5, position[2] + 1.6],
    radius: 3.6,
    label: "Personnel dossier",
    verb: "Open",
    color: COLOR,
    onInteract: () => inspectHotspot("about-dossier"),
  });

  return (
    <group position={position}>
      <mesh geometry={geo.cylinder()} material={mat.hull()} position={[0, 0.3, 0]} scale={[1.4, 0.6, 1.4]} />
      <mesh geometry={geo.torus()} material={mat.neon(COLOR)} position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} scale={1.2} />
      <mesh geometry={geo.cylinder()} material={mat.holo(COLOR, 0.06)} position={[0, 2.1, 0]} scale={[1.2, 2.8, 1.2]} />
      <group position={[0, 2.3, 0]}>
        <SafeBoundary fallback={<mesh geometry={geo.plane()} material={mat.holo(COLOR, 0.2)} scale={[1.7, 2.1, 1]} />}>
          <Suspense fallback={null}>
            <PortraitImage />
          </Suspense>
        </SafeBoundary>
      </group>
      <mesh geometry={geo.plane()} material={mat.glow(COLOR, 0.5)} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[5, 5, 1]} />
    </group>
  );
}

function WallTerminal({ id, position, rotY, label, tab }) {
  const fx = Math.sin(rotY);
  const fz = Math.cos(rotY);
  useInteractable({
    id,
    position: [position[0] + fx * 1.4, 1.6, position[2] + fz * 1.4],
    radius: 3.4,
    label,
    verb: "Open",
    color: COLOR,
    onInteract: () => inspectHotspot(id),
  });
  return null;
}

export default function AboutRoom() {
  const [, d] = layout.size;
  const current = experience[0];
  const stations = Object.fromEntries(layout.stations.map((s) => [s.id, s]));

  return (
    <DepartmentRoom layout={layout} title="ABOUT ME" subtitle="PERSONNEL RECORD · SYED BAKHTAWAR ABBAS">
      <Portrait position={stations["about-dossier"].position} />

      <HoloPanel
        position={[-8.6, 2.9, -1.5]}
        rotY={Math.PI / 2}
        width={5.6}
        height={3.1}
        color={COLOR}
        eyebrow="Profile"
        title={profile.name}
        lines={[
          profile.headline,
          "1+ years delivering web apps and 3D/AR solutions",
          "React · Node.js · FastAPI · PostgreSQL",
          "Unity 3D · WebGL · Three.js · OpenCV",
          profile.location,
        ]}
        footer="Press E nearby for the full profile"
      />
      <WallTerminal {...stations["about-profile"]} />

      <HoloPanel
        position={[8.6, 2.9, -1.5]}
        rotY={-Math.PI / 2}
        width={5.6}
        height={3.1}
        color={COLOR}
        eyebrow="Education"
        title="Academic path"
        titleGap={0.42}
        lines={education.flatMap((e) => [`${e.year} · ${e.title}`, `   ${e.institution} — ${e.score}`])}
        footer="Press E nearby for details"
      />
      <WallTerminal {...stations["about-education"]} />

      <HoloPanel
        position={[-5.6, 2.8, -d / 2 + 0.2]}
        width={4.2}
        height={2.4}
        color={COLOR}
        eyebrow="Focus areas"
        title="Seeking work in"
        titleGap={0.42}
        lines={profile.interests.map((i) => `▸ ${i}`)}
      />
      <HoloPanel
        position={[5.6, 2.8, -d / 2 + 0.2]}
        width={4.2}
        height={2.4}
        color={COLOR}
        eyebrow="Current assignment"
        title={current.role}
        titleGap={0.42}
        lines={[`${current.company} · ${current.location}`, `${current.start} – ${current.end}`]}
      />

      <Console
        id="about-links"
        position={stations["about-links"].position}
        rotY={0}
        color={COLOR}
        label="CV & professional profiles"
        title="CV · GitHub · LinkedIn"
        verb="Open"
        onInteract={() => inspectHotspot("about-links")}
      />
    </DepartmentRoom>
  );
}
