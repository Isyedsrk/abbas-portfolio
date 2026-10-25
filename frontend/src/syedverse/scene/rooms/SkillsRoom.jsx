import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import DepartmentRoom from "./DepartmentRoom";
import ExhibitScreen from "../ExhibitScreen";
import { geo, mat } from "../assets";
import { useInteractable } from "../InteractionManager";
import { LAYOUTS } from "../../layouts";
import { inspectHotspot } from "../../actions";
import { getState, useStore } from "../../store";
import { SKILL_EVIDENCE, skillCategories, skillRelatedNote } from "../../../data/portfolio";

const layout = LAYOUTS.skills;
const COLOR = layout.color;
const CATEGORY_COLORS = {
  frontend: "#38bdf8",
  languages: "#facc15",
  backend: "#4ade80",
  data: "#2dd4bf",
  "3d": "#a78bfa",
  ai: "#f472b6",
  tools: "#fb923c",
};

function Pedestal({ pedestal }) {
  const category = skillCategories.find((c) => c.id === pedestal.categoryId);
  const color = CATEGORY_COLORS[category.id] ?? COLOR;
  const ring = useRef();
  const focused = useStore((s) => s.focused?.id === pedestal.id);
  const active = useStore((s) => s.activeHotspot === pedestal.id);
  const inspecting = useStore((s) => s.world === "skills" && Boolean(s.activeHotspot));
  const fx = Math.sin(pedestal.rotY);
  const fz = Math.cos(pedestal.rotY);

  useInteractable({
    id: pedestal.id,
    position: [pedestal.position[0] + fx * 1.2, 1.5, pedestal.position[2] + fz * 1.2],
    radius: 3,
    label: `${category.title} technologies`,
    verb: "Scan",
    color,
    onInteract: () => inspectHotspot(pedestal.id),
  });

  useFrame((state) => {
    if (getState().settings.reducedMotion || !ring.current) return;
    ring.current.rotation.z = state.clock.elapsedTime * 0.5;
    ring.current.position.y = 0.95 + Math.sin(state.clock.elapsedTime * 1.2 + pedestal.position[0]) * 0.05;
  });

  return (
    <group position={pedestal.position} rotation={[0, pedestal.rotY, 0]}>
      <mesh geometry={geo.hex()} material={mat.hull()} position={[0, 0.35, 0]} scale={[0.95, 0.7, 0.95]} />
      <mesh geometry={geo.hex()} material={mat.neon(color)} position={[0, 0.705, 0]} scale={[0.88, 0.03, 0.88]} />
      <mesh ref={ring} geometry={geo.torus()} material={mat.neon(color)} position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.7} />
      <ExhibitScreen
        active={active}
        dim={inspecting && !active}
        eyebrow={`${category.items.length} technologies`}
        title={category.title}
        meta={category.blurb}
        previewLines={category.items.map((i) => `▸ ${i.name}`)}
        blocks={[
          { kind: "lead", text: category.blurb },
          ...category.items.map((item) => ({
            kind: "card",
            title: item.name,
            tag: SKILL_EVIDENCE[item.evidence] ?? "",
            body: item.usage ?? "",
            footnote: skillRelatedNote(item),
          })),
        ]}
        onSelect={() => inspectHotspot(pedestal.id)}
      />
      <mesh geometry={geo.circle()} material={mat.holo(color, focused || active ? 0.16 : 0.1)} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1.25} />
    </group>
  );
}

export default function SkillsRoom() {
  return (
    <DepartmentRoom layout={layout} title="SKILLS & TECHNOLOGIES" subtitle="TECHNOLOGY LAB · WHAT I BUILD WITH">
      <group position={layout.center}>
        <mesh geometry={geo.cylinder()} material={mat.hull()} position={[0, 0.2, 0]} scale={[1.5, 0.4, 1.5]} />
      </group>
      {layout.pedestals.map((p) => (
        <Pedestal key={p.id} pedestal={p} />
      ))}
    </DepartmentRoom>
  );
}
