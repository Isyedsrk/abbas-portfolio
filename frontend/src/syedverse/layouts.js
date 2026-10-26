/**
 * Pure layout data for every walkable area. Shared by the 3D scene (geometry placement)
 * and the camera (collision + bounds), so they can never drift apart.
 *
 * Conventions: yaw 0 looks toward -Z; a portal/object rotated by `rotY` faces (sin rotY, cos rotY).
 */
import { projects, skillCategories, experience } from "../data/portfolio";

const DEG = Math.PI / 180;

// Portals sit on a front-facing arc (left → right in menu order) so the guided overview camera
// near the hub entrance (+Z) can see and click every one of them.
const ACCENT = "#36D9E8";

export const DEPARTMENTS = [
  { id: "about", label: "About Me", short: "About", portalLabel: "About", color: ACCENT },
  { id: "projects", label: "Projects", short: "Projects", portalLabel: "Projects", color: ACCENT },
  { id: "skills", label: "Skills & Technologies", short: "Skills", portalLabel: "Skills", color: ACCENT },
  { id: "experience", label: "Experience", short: "Experience", portalLabel: "Experience", color: ACCENT },
  { id: "contact", label: "Contact", short: "Contact", portalLabel: "Contact", color: ACCENT },
];

/** Ring hues in the Hub. The station chrome stays cyan; these identify each gateway. */
export const PORTAL_COLORS = {
  about: "#38bdf8",
  projects: "#fb923c",
  skills: "#4ade80",
  experience: "#a78bfa",
  contact: "#f87171",
};

/** Sections that open as readable panels. */
export const SECTION_IDS = ["about", "projects", "skills", "experience", "contact"];

export const getDepartment = (id) => DEPARTMENTS.find((d) => d.id === id) ?? null;

export const HUB_RADIUS = 18;
/** Centre of the portal semicircle. The character stands here and the hub camera orbits it. */
export const HUB_PIVOT = [0, 1.0];
const PORTAL_ARC_RADIUS = 7;
const PORTAL_ARC_HALF = 58;
/** How far the hub camera may swing across the portal arc, in radians. */
export const HUB_ORBIT_LIMIT = 0.34;
/** Vertical field of view for the hub overview. */
export const HUB_FOV = 46;
/**
 * Default hub overview: just behind the character, near head height, looking out over the portal arc.
 * Positions are the resting pose (azimuth 0, zoom 1).
 */
export const HUB_VIEW = { pos: [0, 1.4, 6.6], look: [0, 1.78, -6.4] };
/** About and Contact stay in the station data, but they are not gateways on the hub for now. */
const HUB_PORTAL_IDS = new Set(["projects", "skills", "experience"]);
export const HUB_DEPARTMENTS = DEPARTMENTS.filter((d) => HUB_PORTAL_IDS.has(d.id));
export const EYE_HEIGHT = 1.7;

const polar = (deg, r) => [Math.sin(deg * DEG) * r, Math.cos(deg * DEG) * r];

export const hubPortals = DEPARTMENTS.flatMap((d, i) => {
  if (!HUB_PORTAL_IDS.has(d.id)) return [];
  const t = DEPARTMENTS.length === 1 ? 0.5 : i / (DEPARTMENTS.length - 1);
  const theta = (-PORTAL_ARC_HALF + t * 2 * PORTAL_ARC_HALF) * DEG;
  const x = HUB_PIVOT[0] + Math.sin(theta) * PORTAL_ARC_RADIUS;
  const z = HUB_PIVOT[1] - Math.cos(theta) * PORTAL_ARC_RADIUS;
  const rotY = -theta;
  const fx = Math.sin(rotY);
  const fz = Math.cos(rotY);
  return [{
    ...d,
    position: [x, 0, z],
    /** Faces the centre of the arc (and so the hub camera). */
    rotY,
    /** Where the camera stops in front of the portal before stepping through. */
    entry: { position: [x + fx * 2.3, 1.72, z + fz * 2.3], lookAt: [x, 1.15, z] },
  }];
});

const hub = {
  id: "hub",
  label: "Central Hub",
  color: ACCENT,
  bounds: { type: "circle", r: 16.4 },
  yRange: [1.1, 5.5],
  spawn: { pos: HUB_VIEW.pos, yaw: 0 },
  colliders: [
    { type: "circle", x: HUB_PIVOT[0], z: HUB_PIVOT[1], r: 1.15 },
    ...hubPortals.map((p) => ({ type: "circle", x: p.position[0], z: p.position[2], r: 1.15 })),
  ],
};

/** Rectangular department rooms share a shell; content is placed relative to the room centre. */
function room(id, w, d, extra = {}) {
  const dept = getDepartment(id);
  const exitZ = d / 2 - 0.9;
  return {
    id,
    label: dept.label,
    color: dept.color,
    size: [w, d],
    height: 7,
    bounds: { type: "box", minX: -w / 2 + 0.6, maxX: w / 2 - 0.6, minZ: -d / 2 + 0.6, maxZ: d / 2 - 0.6 },
    yRange: [1.1, 5.2],
    spawn: { pos: [0, EYE_HEIGHT, d / 2 - 3.4], yaw: 0 },
    exitPortal: { position: [0, 0, exitZ], rotY: Math.PI },
    ...extra,
    colliders: [{ type: "circle", x: 0, z: exitZ, r: 1.2 }, ...(extra.colliders ?? [])],
  };
}

/* ---------- About ---------- */
const about = room("about", 18, 20, {
  stations: [
    { id: "about-dossier", kind: "pedestal", position: [0, 0, -1.5], tab: "profile", label: "Open personnel dossier" },
    { id: "about-profile", kind: "wall", position: [-8.4, 0, -1.5], rotY: Math.PI / 2, tab: "profile", label: "Read profile" },
    { id: "about-education", kind: "wall", position: [8.4, 0, -1.5], rotY: -Math.PI / 2, tab: "education", label: "View education records" },
    { id: "about-links", kind: "console", position: [0, 0, -7.2], rotY: 0, tab: "links", label: "Download CV & profiles" },
  ],
  colliders: [
    { type: "circle", x: 0, z: -1.5, r: 1.7 },
    { type: "box", minX: -1.4, maxX: 1.4, minZ: -7.8, maxZ: -6.6 },
  ],
});

/* ---------- Projects ---------- */
/** Shared by kiosk meshes and inspect-camera poses so framing cannot drift from the screens. */
export const PROJECT_SCREEN = {
  width: 2.2,
  height: 1.3,
  localY: 2.28,
  tilt: -0.08,
  /** Vertical fraction of the FOV the screen should occupy when inspecting. */
  inspectFill: 0.76,
};

/** Shared by Skills / Experience exhibit meshes and their inspect-camera poses. */
export const EXHIBIT_SCREEN = {
  width: 2.4,
  height: 1.58,
  localY: 2.12,
  localZ: 0,
  tilt: -0.05,
  inspectFill: 0.7,
};

const PROJECT_RING = 9;
const PROJECTS_CENTER_Z = -2;
const projectArcStart = 42;
const projectArcEnd = 318;
const stationProjects = projects.filter((p) => !p.hideIn3D);
const projectKiosks = stationProjects.map((p, i) => {
  const t = stationProjects.length === 1 ? 0.5 : i / (stationProjects.length - 1);
  const deg = projectArcEnd - t * (projectArcEnd - projectArcStart);
  const [x, z] = polar(deg, PROJECT_RING);
  return {
    id: `project-${p.id}`,
    projectId: p.id,
    position: [x, 0, z + PROJECTS_CENTER_Z],
    rotY: deg * DEG + Math.PI,
  };
});

const PROJECTS_VIEW = {
  pos: [0, 1.92, PROJECTS_CENTER_Z + 5.5],
  look: [0, 1.28, PROJECTS_CENTER_Z],
};

const projectsRoom = room("projects", 26, 28, {
  center: [0, 0, PROJECTS_CENTER_Z],
  kiosks: projectKiosks,
  podium: { position: [0, 0, PROJECTS_CENTER_Z] },
  spawn: {
    pos: PROJECTS_VIEW.pos,
    yaw: 0,
    glideTo: { position: PROJECTS_VIEW.pos, lookAt: PROJECTS_VIEW.look },
  },
  colliders: [
    { type: "circle", x: 0, z: PROJECTS_CENTER_Z, r: 1.2 },
    ...projectKiosks.map((k) => ({ type: "circle", x: k.position[0], z: k.position[2], r: 0.9 })),
  ],
});

/* ---------- Skills ---------- */
const SKILL_RING = 6.8;
const SKILLS_CENTER_Z = -1.5;
const skillPedestals = skillCategories.map((c, i) => {
  const deg = 180 + (i - (skillCategories.length - 1) / 2) * (300 / skillCategories.length);
  const [x, z] = polar(deg, SKILL_RING);
  return {
    id: `skills-${c.id}`,
    categoryId: c.id,
    position: [x, 0, z + SKILLS_CENTER_Z],
    rotY: deg * DEG + Math.PI,
  };
});

const skills = room("skills", 22, 22, {
  center: [0, 0, SKILLS_CENTER_Z],
  pedestals: skillPedestals,
  colliders: [
    { type: "circle", x: 0, z: SKILLS_CENTER_Z, r: 1.6 },
    ...skillPedestals.map((p) => ({ type: "circle", x: p.position[0], z: p.position[2], r: 1 })),
  ],
});

/* ---------- Experience ---------- */
const timelineEntries = experience.map((e) => ({ id: e.id, kind: "work", title: e.role, org: e.company }));
const EXP_DEPTH = 22;
const missionMarkers = timelineEntries.map((entry, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const z = EXP_DEPTH / 2 - 8 - i * 4.6;
  return {
    ...entry,
    markerId: `mission-${entry.id}`,
    position: [side * 3.4, 0, z],
    nodePosition: [0, 0, z],
    rotY: side === -1 ? Math.PI / 2 : -Math.PI / 2,
  };
});

const experienceRoom = room("experience", 13, EXP_DEPTH, {
  markers: missionMarkers,
  colliders: missionMarkers.map((m) => ({ type: "circle", x: m.position[0], z: m.position[2], r: 0.9 })),
});

/* ---------- Contact ---------- */
const contactRoom = room("contact", 18, 18, {
  array: [0, 0, -3],
  terminal: { id: "contact-terminal", position: [0, 0, 1.2], label: "Open comms terminal" },
  channels: [
    { id: "contact-email", channel: "email", position: [-8.4, 0, -2], rotY: Math.PI / 2, label: "Email channel" },
    { id: "contact-linkedin", channel: "linkedin", position: [0, 0, -8.4], rotY: 0, label: "LinkedIn channel" },
    { id: "contact-github", channel: "github", position: [8.4, 0, -2], rotY: -Math.PI / 2, label: "GitHub channel" },
  ],
  colliders: [
    { type: "circle", x: 0, z: -3, r: 2.2 },
    { type: "circle", x: 0, z: 1.2, r: 0.9 },
  ],
});

export const LAYOUTS = {
  hub,
  about,
  projects: projectsRoom,
  skills,
  experience: experienceRoom,
  contact: contactRoom,
};

export const getLayout = (world) => LAYOUTS[world] ?? LAYOUTS.hub;
