import Portal from "../Portal";
import DepartmentHotspots from "../DepartmentHotspots";
import { RoomShell, WallSign } from "../props";
import { leaveDepartment, returnToHub } from "../../actions";

/** Shared shell for every department: walls, signage, lighting, hotspots, and the return portal. */
export default function DepartmentRoom({ layout, title, subtitle, children }) {
  const [, d] = layout.size;
  return (
    <group>
      <RoomShell layout={layout} />
      <WallSign layout={layout} title={title} subtitle={subtitle} />
      <Portal
        id={`exit-${layout.id}`}
        position={layout.exitPortal.position}
        rotY={layout.exitPortal.rotY}
        color="#22d3ee"
        label="Central Hub"
        verb="Return to"
        size={1.25}
        onEnter={returnToHub}
        onClick={leaveDepartment}
      />
      <pointLight position={[0, 5.5, 0]} color={layout.color} intensity={14} distance={d} decay={1.5} />
      <pointLight position={[0, 5.5, d / 2 - 4]} color="#bfefff" intensity={8} distance={14} decay={1.5} />
      {children}
      <DepartmentHotspots departmentId={layout.id} color="#22d3ee" />
    </group>
  );
}
