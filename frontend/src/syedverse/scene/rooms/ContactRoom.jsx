import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import DepartmentRoom from "./DepartmentRoom";
import HoloPanel from "../HoloPanel";
import { Console } from "../props";
import { geo, mat } from "../assets";
import { useInteractable } from "../InteractionManager";
import { LAYOUTS } from "../../layouts";
import { inspectHotspot } from "../../actions";
import { getState } from "../../store";
import { contact } from "../../../data/portfolio";

const layout = LAYOUTS.contact;
const COLOR = layout.color;

const CHANNEL_COPY = {
  email: { title: "Email", lines: [contact.email, "", "Fastest way to reach me."] },
  linkedin: { title: "LinkedIn", lines: [`in/${contact.linkedinHandle}`, "", "Professional profile & history."] },
  github: { title: "GitHub", lines: [`github.com/${contact.githubHandle}`, "", "Public repositories."] },
};

function CommsArray({ position }) {
  const dish = useRef();
  useFrame((state) => {
    if (getState().settings.reducedMotion || !dish.current) return;
    dish.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.6;
  });
  return (
    <group position={position}>
      <mesh geometry={geo.cylinder()} material={mat.hull()} position={[0, 0.3, 0]} scale={[2, 0.6, 2]} />
      <mesh geometry={geo.torus()} material={mat.neon(COLOR)} position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} scale={1.8} />
      <mesh geometry={geo.cylinder()} material={mat.trim()} position={[0, 1.6, 0]} scale={[0.18, 2, 0.18]} />
      <group ref={dish} position={[0, 2.9, 0]}>
        <mesh rotation={[-0.5, 0, 0]} material={mat.trim()}>
          <sphereGeometry args={[1.5, 32, 12, 0, Math.PI * 2, 0, 0.9]} />
        </mesh>
        <mesh geometry={geo.cylinder()} material={mat.neon(COLOR)} position={[0, 0.5, 0.45]} rotation={[0.5, 0, 0]} scale={[0.04, 1.2, 0.04]} />
        <mesh geometry={geo.sphere()} material={mat.neon("#fecaca")} position={[0, 1.0, 0.75]} scale={0.1} />
      </group>
      {[1.2, 1.8, 2.4].map((r) => (
        <mesh key={r} geometry={geo.thinTorus()} material={mat.holo(COLOR, 0.35)} position={[0, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={r} />
      ))}
      <mesh geometry={geo.plane()} material={mat.glow(COLOR, 0.5)} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[6, 6, 1]} />
    </group>
  );
}

function Channel({ ch }) {
  const copy = CHANNEL_COPY[ch.channel];
  const fx = Math.sin(ch.rotY);
  const fz = Math.cos(ch.rotY);
  useInteractable({
    id: ch.id,
    position: [ch.position[0] + fx * 1.4, 1.6, ch.position[2] + fz * 1.4],
    radius: 3.2,
    label: ch.label,
    verb: "Open",
    color: COLOR,
    onInteract: () => inspectHotspot(ch.id),
  });
  return (
    <HoloPanel
      position={[ch.position[0], 2.8, ch.position[2]]}
      rotY={ch.rotY}
      width={3.8}
      height={2}
      color={COLOR}
      eyebrow="Channel open"
      title={copy.title}
      titleGap={0.42}
      lines={copy.lines}
    />
  );
}

export default function ContactRoom() {
  return (
    <DepartmentRoom layout={layout} title="CONTACT" subtitle="COMMUNICATIONS ARRAY · OPEN A CHANNEL">
      <CommsArray position={layout.array} />
      <Console
        id={layout.terminal.id}
        position={layout.terminal.position}
        rotY={0}
        color={COLOR}
        label="Comms terminal"
        title="Send a message"
        verb="Open"
        onInteract={() => inspectHotspot(layout.terminal.id)}
      />
      {layout.channels.map((ch) => (
        <Channel key={ch.id} ch={ch} />
      ))}
    </DepartmentRoom>
  );
}
