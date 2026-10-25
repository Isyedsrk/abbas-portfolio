import { Suspense, useLayoutEffect } from "react";
import { Text, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import DepartmentRoom from "./DepartmentRoom";
import DeveloperCharacter from "../DeveloperCharacter";
import { FONTS, geo, mat } from "../assets";
import { useInteractable } from "../InteractionManager";
import { LAYOUTS, PROJECT_SCREEN } from "../../layouts";
import { inspectHotspot } from "../../actions";
import { useStore } from "../../store";
import SafeBoundary from "../../SafeBoundary";
import { getProject, projectMatchesFilter } from "../../../data/portfolio";

const layout = LAYOUTS.projects;
const COLOR = layout.color;
const SCREEN_W = PROJECT_SCREEN.width;
const SCREEN_H = PROJECT_SCREEN.height;
const PODIUM_H = 0.28;
const PODIUM_R = 1.05;

function Thumbnail({ url, dim }) {
  const tex = useTexture(url);
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
  }, [tex, gl]);
  const img = tex.image;
  const aspect = img && img.height ? img.width / img.height : 16 / 10;
  const [w, h] = aspect > SCREEN_W / SCREEN_H ? [SCREEN_W, SCREEN_W / aspect] : [SCREEN_H * aspect, SCREEN_H];
  return (
    <mesh geometry={geo.plane()} position={[0, 0, 0.012]} scale={[w, h, 1]}>
      <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={dim ? 0.22 : 1} />
    </mesh>
  );
}

function NoImage({ project, dim }) {
  return (
    <Text font={FONTS.display} fontSize={0.11} maxWidth={SCREEN_W - 0.3} textAlign="center" color={COLOR} fillOpacity={dim ? 0.25 : 0.85} anchorX="center" anchorY="middle" position={[0, 0, 0.012]} lineHeight={1.4}>
      {project.confidential && !project.liveUrl
        ? "CONFIDENTIAL\nNO SCREENSHOTS PUBLISHED"
        : "NO SCREENSHOT IN ARCHIVE\nLIVE BUILD LINKED IN DETAILS"}
    </Text>
  );
}

function Kiosk({ kiosk }) {
  const project = getProject(kiosk.projectId);
  const filter = useStore((s) => s.projectFilter);
  const focused = useStore((s) => s.focused?.id === kiosk.id);
  const match = projectMatchesFilter(project, filter);
  const dim = !match;

  const fx = Math.sin(kiosk.rotY);
  const fz = Math.cos(kiosk.rotY);
  useInteractable({
    id: kiosk.id,
    position: [kiosk.position[0] + fx * 1.1, 1.6, kiosk.position[2] + fz * 1.1],
    radius: 3,
    label: project.title,
    verb: "View project",
    color: COLOR,
    onInteract: () => inspectHotspot(kiosk.id),
  });

  const accent = project.type === "office" ? "#fbbf24" : "#38bdf8";

  return (
    <group position={kiosk.position} rotation={[0, kiosk.rotY, 0]}>
      <mesh geometry={geo.cylinder()} material={mat.hull()} position={[0, 0.16, 0]} scale={[0.72, 0.32, 0.72]} />
      <mesh geometry={geo.torus()} material={mat.neon(dim ? "#3a3f48" : accent)} position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.74} />
      <mesh geometry={geo.box()} material={mat.trim()} position={[0, 1.05, -0.05]} scale={[0.12, 1.35, 0.12]} />

      <group position={[0, PROJECT_SCREEN.localY, 0]} rotation={[PROJECT_SCREEN.tilt, 0, 0]}>
        <mesh geometry={geo.box()} material={mat.hullDark()} position={[0, 0, -0.04]} scale={[SCREEN_W + 0.2, SCREEN_H + 0.2, 0.06]} />
        <mesh geometry={geo.plane()} material={mat.holo(dim ? "#30343b" : "#0a1218", focused ? 0.12 : 0.04)} scale={[SCREEN_W + 0.1, SCREEN_H + 0.1, 1]} />
        {project.thumbnail ? (
          <SafeBoundary fallback={<NoImage project={project} dim={dim} />}>
            <Suspense fallback={null}>
              <Thumbnail url={project.thumbnail} dim={dim} />
            </Suspense>
          </SafeBoundary>
        ) : (
          <NoImage project={project} dim={dim} />
        )}
        <mesh geometry={geo.plane()} material={mat.neon(dim ? "#30343b" : focused ? "#ffffff" : accent)} position={[0, -SCREEN_H / 2 - 0.1, 0.01]} scale={[SCREEN_W + 0.2, 0.025, 1]} />
      </group>
    </group>
  );
}

function GalleryPodium() {
  const [x, , z] = layout.center;
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={geo.cylinder()} material={mat.hull()} position={[0, PODIUM_H / 2, 0]} scale={[PODIUM_R, PODIUM_H, PODIUM_R]} />
      <mesh geometry={geo.circle()} material={mat.hullDark()} rotation={[-Math.PI / 2, 0, 0]} position={[0, PODIUM_H + 0.002, 0]} scale={PODIUM_R} />
      <mesh geometry={geo.torus()} material={mat.neon(COLOR)} position={[0, PODIUM_H + 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} scale={PODIUM_R} />
      <DeveloperCharacter position={[0, PODIUM_H, 0]} scale={0.52} followCamera="orbit" />
    </group>
  );
}

export default function ProjectsRoom() {
  return (
    <DepartmentRoom layout={layout} title="PROJECTS" subtitle="EXHIBITION HALL · PERSONAL & PROFESSIONAL WORK">
      <GalleryPodium />
      {layout.kiosks.map((k) => (
        <Kiosk key={k.id} kiosk={k} />
      ))}
    </DepartmentRoom>
  );
}
