import InteractiveHotspot from "./InteractiveHotspot";
import { getDepartmentHotspots } from "../hotspots";
import { inspectHotspot } from "../actions";
import { useStore } from "../store";

/** Every inspection hotspot of one department, driven by hotspots.js. */
export default function DepartmentHotspots({ departmentId, color }) {
  const activeHotspot = useStore((s) => s.activeHotspot);
  return getDepartmentHotspots(departmentId).map((h) => (
    <InteractiveHotspot
      key={h.id}
      hotspot={h}
      color={color}
      active={activeHotspot === h.id}
      onSelect={inspectHotspot}
    />
  ));
}
