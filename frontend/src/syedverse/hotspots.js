/**
 * Interactive hotspot definitions for every department, derived from the platform positions in
 * layouts.js so a marker always sits in front of the object it describes.
 *
 * Hotspot shape:
 *   id, departmentId, title, subtitle?, icon?
 *   platformId   – the layout station / platform it belongs to
 *   position     – world position of the marker
 *   cameraPosition, lookAt – where the camera stops and what it faces
 *   panel        – { type, ...payload } opened in the docked detail panel on arrival
 *   action?      – optional custom navigation instead of a panel
 *
 * Coordinates follow layouts.js: yaw 0 looks toward -Z; an object rotated by `rotY` faces
 * (sin rotY, cos rotY).
 */
import { EXHIBIT_SCREEN, LAYOUTS, PROJECT_SCREEN } from "./layouts";
import { contact, education, experience, getProject, skillCategories } from "../data/portfolio";

const front = (pos, rotY, dist, y) => [pos[0] + Math.sin(rotY) * dist, y, pos[2] + Math.cos(rotY) * dist];

/**
 * Build a hotspot for a platform at `at` facing `rotY`.
 * `marker` / `markerY`: marker distance in front and height. `cam` / `camY`: camera stand-off and
 * eye height. `lookY`: height of the point the camera faces on the platform.
 */
function station({ id, departmentId, title, subtitle, icon, platformId, at, rotY, marker, markerY, cam, camY, lookY, panel, action }) {
  return {
    id,
    departmentId,
    title,
    subtitle,
    icon,
    platformId: platformId ?? id,
    position: front(at, rotY, marker, markerY),
    cameraPosition: front(at, rotY, cam, camY),
    lookAt: [at[0], lookY, at[2]],
    panel,
    action,
  };
}

/** Camera flights inside these rooms travel around the centrepiece instead of through it. */
export const DEPARTMENT_PIVOTS = {
  about: [0, -1.5],
  projects: LAYOUTS.projects.center ? [LAYOUTS.projects.center[0], LAYOUTS.projects.center[2]] : null,
  skills: LAYOUTS.skills.center ? [LAYOUTS.skills.center[0], LAYOUTS.skills.center[2]] : null,
  contact: [LAYOUTS.contact.array[0], LAYOUTS.contact.array[2]],
  experience: null,
};

/* ---------- Skills: one platform per real skill category ---------- */
const skills = LAYOUTS.skills.pedestals.map((p) => {
  const category = skillCategories.find((c) => c.id === p.categoryId);
  const inspect = screenInspectPose(p.position, p.rotY, EXHIBIT_SCREEN);
  return {
    ...station({
      id: p.id,
      departmentId: "skills",
      title: category.title,
      subtitle: `${category.items.length} technologies`,
      icon: "skills",
      at: p.position,
      rotY: p.rotY,
      marker: 1.25,
      markerY: 0.95,
      cam: 4.1,
      camY: 1.9,
      lookY: 1.75,
      panel: { type: "skills", categoryId: category.id },
    }),
    cameraPosition: inspect.cameraPosition,
    lookAt: inspect.lookAt,
  };
});

function inspectDistance(screen, fovDeg = 62) {
  const half = (fovDeg * Math.PI) / 360;
  return screen.height / 2 / Math.tan(half) / screen.inspectFill;
}

/**
 * Stand-off that keeps a whole exhibit inside the frustum.
 * Height still uses inspectFill. Width uses a near-full horizontal fit, so a narrow
 * viewport (the phone top pane) pulls the camera back along the same ray.
 * On a wide viewport the height distance is larger, and desktop framing stays put.
 */
export function screenStandOff(screen, aspect, fovDeg = 62, widthFill = 0.92) {
  const vHalf = (fovDeg * Math.PI) / 360;
  const hHalf = Math.atan(Math.tan(vHalf) * Math.max(0.2, aspect || 1));
  const distH = screen.height / 2 / Math.tan(vHalf) / screen.inspectFill;
  const distW = screen.width / 2 / Math.tan(hHalf) / widthFill;
  return Math.max(distH, distW);
}

/** Authored inspect pose, moved back along its ray when the viewport is too narrow. */
export function fittedExhibitPosition(hotspot, aspect) {
  const look = hotspot.lookAt;
  const cam = hotspot.cameraPosition;
  const dx = cam[0] - look[0];
  const dy = cam[1] - look[1];
  const dz = cam[2] - look[2];
  const base = Math.hypot(dx, dy, dz) || 1;
  const dist = Math.max(base, screenStandOff(EXHIBIT_SCREEN, aspect));
  const scale = dist / base;
  return [look[0] + dx * scale, look[1] + dy * scale, look[2] + dz * scale];
}

/** Perpendicular distance from a world point to the authored inspect ray. */
export function exhibitRayGap(hotspot, x, y, z) {
  const look = hotspot.lookAt;
  const cam = hotspot.cameraPosition;
  const dx = cam[0] - look[0];
  const dy = cam[1] - look[1];
  const dz = cam[2] - look[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const px = x - look[0];
  const py = y - look[1];
  const pz = z - look[2];
  const cx = dy * pz - dz * py;
  const cy = dz * px - dx * pz;
  const cz = dx * py - dy * px;
  return Math.hypot(cx, cy, cz) / len;
}

/** Camera standing in front of a department screen, looking at its centre along the screen normal. */
function screenInspectPose(origin, rotY, screen) {
  const dist = inspectDistance(screen);
  const { localY, localZ = 0, tilt = 0 } = screen;
  const cosT = Math.cos(tilt);
  const nx = Math.sin(rotY) * cosT;
  const ny = -Math.sin(tilt);
  const nz = Math.cos(rotY) * cosT;
  const lookAt = [origin[0] + Math.sin(rotY) * localZ, localY, origin[2] + Math.cos(rotY) * localZ];
  return {
    cameraPosition: [lookAt[0] + nx * dist, lookAt[1] + ny * dist, lookAt[2] + nz * dist],
    lookAt,
  };
}

/* ---------- Projects: one display per project ---------- */
const projectsLayout = LAYOUTS.projects;
const projects = [
  ...projectsLayout.kiosks.map((k) => {
    const project = getProject(k.projectId);
    const inspect = screenInspectPose(k.position, k.rotY, PROJECT_SCREEN);
    return {
      ...station({
        id: k.id,
        departmentId: "projects",
        title: project.title,
        subtitle: project.subtitle,
        icon: "projects",
        at: k.position,
        rotY: k.rotY,
        marker: 1.15,
        markerY: 0.85,
        cam: 3.4,
        camY: 1.9,
        lookY: 1.95,
        panel: { type: "projects", view: "detail", projectId: project.id },
      }),
      cameraPosition: inspect.cameraPosition,
      lookAt: inspect.lookAt,
    };
  }),
];

/* ---------- Experience: one display per role ---------- */
const experienceSpots = LAYOUTS.experience.markers.map((m) => {
  const inspect = screenInspectPose(m.position, m.rotY, EXHIBIT_SCREEN);
  return {
    ...station({
      id: m.markerId,
      departmentId: "experience",
      title: m.title,
      subtitle: m.org,
      icon: "experience",
      platformId: m.markerId,
      at: m.position,
      rotY: m.rotY,
      marker: 1.0,
      markerY: 0.85,
      cam: 3.1,
      camY: 1.9,
      lookY: 1.9,
      panel: { type: "experience", entryId: m.id },
    }),
    cameraPosition: inspect.cameraPosition,
    lookAt: inspect.lookAt,
  };
});

/* ---------- About ---------- */
const aboutLayout = LAYOUTS.about;
const aboutStation = Object.fromEntries(aboutLayout.stations.map((s) => [s.id, s]));
const [, aboutDepth] = aboutLayout.size;
const backWallZ = -aboutDepth / 2 + 0.2;
const about = [
  station({
    id: "about-dossier",
    departmentId: "about",
    title: "Profile",
    subtitle: "Personnel dossier",
    icon: "about",
    at: aboutStation["about-dossier"].position,
    rotY: 0,
    marker: 1.75,
    markerY: 0.95,
    cam: 4.0,
    camY: 1.9,
    lookY: 2.0,
    panel: { type: "about", tab: "profile" },
  }),
  station({
    id: "about-profile",
    departmentId: "about",
    title: "Summary",
    subtitle: "Who I am",
    icon: "about",
    at: [-8.6, 0, -1.5],
    rotY: Math.PI / 2,
    marker: 1.2,
    markerY: 1.15,
    cam: 4.8,
    camY: 2.3,
    lookY: 2.85,
    panel: { type: "about", tab: "profile" },
  }),
  station({
    id: "about-education",
    departmentId: "about",
    title: "Education",
    subtitle: `${education.length} records`,
    icon: "education",
    at: [8.6, 0, -1.5],
    rotY: -Math.PI / 2,
    marker: 1.2,
    markerY: 1.15,
    cam: 4.8,
    camY: 2.3,
    lookY: 2.85,
    panel: { type: "about", tab: "education" },
  }),
  station({
    id: "about-journey",
    departmentId: "about",
    title: "Professional journey",
    subtitle: `${experience[0].role} · ${experience[0].company}`,
    icon: "experience",
    at: [5.6, 0, backWallZ],
    rotY: 0,
    marker: 1.0,
    markerY: 1.2,
    cam: 3.6,
    camY: 2.2,
    lookY: 2.7,
    panel: { type: "experience", entryId: experience[0].id },
  }),
  station({
    id: "about-links",
    departmentId: "about",
    title: "Resume & profiles",
    subtitle: "CV · GitHub · LinkedIn",
    icon: "cv",
    at: aboutStation["about-links"].position,
    rotY: 0,
    marker: 0.95,
    markerY: 1.15,
    cam: 2.8,
    camY: 1.75,
    lookY: 1.25,
    panel: { type: "about", tab: "links" },
  }),
];

/* ---------- Contact: only the real channels ---------- */
const contactLayout = LAYOUTS.contact;
const CHANNEL_TITLES = {
  email: { title: "Email", subtitle: contact.email, icon: "email" },
  linkedin: { title: "LinkedIn", subtitle: "Professional profile", icon: "linkedin" },
  github: { title: "GitHub", subtitle: contact.githubHandle, icon: "github" },
};
const contactSpots = [
  ...contactLayout.channels.map((ch) =>
    station({
      id: ch.id,
      departmentId: "contact",
      ...CHANNEL_TITLES[ch.channel],
      at: [ch.position[0] - Math.sin(ch.rotY) * 0.2, 0, ch.position[2] - Math.cos(ch.rotY) * 0.2],
      rotY: ch.rotY,
      marker: 1.1,
      markerY: 1.35,
      cam: ch.channel === "linkedin" ? 3.1 : 3.9,
      camY: 2.2,
      lookY: 2.7,
      panel: { type: "contact", channel: ch.channel },
    })
  ),
  station({
    id: contactLayout.terminal.id,
    departmentId: "contact",
    title: "All contact details",
    subtitle: "Email · Phone · Profiles",
    icon: "contact",
    at: contactLayout.terminal.position,
    rotY: 0,
    marker: 0.95,
    markerY: 1.15,
    cam: 2.8,
    camY: 1.75,
    lookY: 1.25,
    panel: { type: "contact" },
  }),
];

export const HOTSPOTS = {
  skills,
  projects,
  experience: experienceSpots,
  about,
  contact: contactSpots,
};

const byId = new Map(Object.values(HOTSPOTS).flat().map((h) => [h.id, h]));

export const getHotspot = (id) => byId.get(id) ?? null;
export const getDepartmentHotspots = (departmentId) => HOTSPOTS[departmentId] ?? [];

/** Hotspot that presents a given panel payload, so in-panel navigation can move the camera too. */
export function findHotspotFor(type, key) {
  if (type === "skills") return getHotspot(`skills-${key}`);
  if (type === "projects") return getHotspot(`project-${key}`);
  if (type === "experience") return getHotspot(`mission-${key}`);
  if (type === "about") return getHotspot(key === "profile" ? "about-dossier" : `about-${key}`);
  if (type === "contact") return getHotspot(key ? `contact-${key}` : "contact-terminal");
  return null;
}
