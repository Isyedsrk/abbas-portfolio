import DepartmentRoom from "./DepartmentRoom";
import ExhibitScreen from "../ExhibitScreen";
import { geo, mat } from "../assets";
import { useInteractable } from "../InteractionManager";
import { LAYOUTS } from "../../layouts";
import { inspectHotspot } from "../../actions";
import { useStore } from "../../store";
import { experience, getProject } from "../../../data/portfolio";

const layout = LAYOUTS.experience;
const COLOR = layout.color;

function Marker({ m, index }) {
  const focused = useStore((s) => s.focused?.id === m.markerId);
  const active = useStore((s) => s.activeHotspot === m.markerId);
  const inspecting = useStore((s) => s.world === "experience" && Boolean(s.activeHotspot));
  const fx = Math.sin(m.rotY);
  const fz = Math.cos(m.rotY);
  const work = experience.find((e) => e.id === m.id);
  const related = work?.projectIds?.map(getProject).filter(Boolean) ?? [];

  useInteractable({
    id: m.markerId,
    position: [m.position[0] + fx * 1.3, 1.5, m.position[2] + fz * 1.3],
    radius: 3,
    label: `${m.title} — ${m.org}`,
    verb: "Open mission log",
    color: COLOR,
    onInteract: () => inspectHotspot(m.markerId),
  });

  const previewLines = work ? work.highlights.slice(0, 2).map((h) => `▸ ${h}`) : [];

  return (
    <group>
      <mesh geometry={geo.sphere()} material={mat.neon(COLOR)} position={[0, 0.12, m.nodePosition[2]]} scale={focused || active ? 0.2 : 0.14} />
      <mesh geometry={geo.box()} material={mat.neon(COLOR)} position={[m.position[0] / 2, 0.03, m.position[2]]} scale={[Math.abs(m.position[0]), 0.02, 0.04]} />

      <group position={m.position} rotation={[0, m.rotY, 0]}>
        <mesh geometry={geo.box()} material={mat.hull()} position={[0, 0.25, -0.2]} scale={[2.8, 0.5, 0.6]} />
        <mesh geometry={geo.box()} material={mat.neon(COLOR)} position={[0, 0.52, 0.1]} scale={[2.6, 0.03, 0.03]} />
        <ExhibitScreen
          active={active}
          dim={inspecting && !active}
          eyebrow={`Role ${String(index + 1).padStart(2, "0")}`}
          title={m.title}
          meta={work ? `${work.company} · ${work.location}` : m.org}
          previewLines={previewLines}
          blocks={
            work
              ? [
                  { kind: "lead", text: `${work.company} · ${work.location}` },
                  { kind: "dates", text: `${work.start} – ${work.end}` },
                  { kind: "label", text: "Responsibilities" },
                  ...work.highlights.map((h) => ({ kind: "bullet", text: h })),
                  ...(related.length
                    ? [
                        { kind: "label", text: "Related work" },
                        { kind: "related", text: related.map((p) => p.title).join(" · ") },
                      ]
                    : []),
                ]
              : [{ kind: "copy", text: m.title }]
          }
          onSelect={() => inspectHotspot(m.markerId)}
        />
      </group>
      <mesh geometry={geo.plane()} material={mat.glow(COLOR, 0.4)} position={[m.position[0], 0.02, m.position[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[3, 3, 1]} />
    </group>
  );
}

export default function ExperienceRoom() {
  const [, d] = layout.size;
  const first = layout.markers[0].nodePosition[2] + 1.5;
  const last = layout.markers[layout.markers.length - 1].nodePosition[2] - 1.5;

  return (
    <DepartmentRoom layout={layout} title="EXPERIENCE" subtitle="PROFESSIONAL ROLES · NEWEST FIRST">
      <mesh geometry={geo.box()} material={mat.neon(COLOR)} position={[0, 0.02, (first + last) / 2]} scale={[0.06, 0.02, first - last]} />
      <mesh geometry={geo.plane()} material={mat.holo(COLOR, 0.08)} position={[0, 0.015, (first + last) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.6, first - last, 1]} />
      {layout.markers.map((m, i) => (
        <Marker key={m.markerId} m={m} index={i} />
      ))}
      <pointLight position={[0, 5, -d / 4]} color={COLOR} intensity={10} distance={18} decay={1.5} />
    </DepartmentRoom>
  );
}
