import * as THREE from "three";
import rajdhaniSemi from "@fontsource/rajdhani/files/rajdhani-latin-600-normal.woff?url";
import rajdhaniMedium from "@fontsource/rajdhani/files/rajdhani-latin-500-normal.woff?url";

/** Shared with the CSS tokens in syedverse.css. */
export const PALETTE = {
  bg: "#05090D",
  surface: "#0B141D",
  surface2: "#111E29",
  accent: "#36D9E8",
  steel: "#7895AA",
  text: "#EAF2F7",
  muted: "#93A7B7",
};

export const FONTS = {
  display: rajdhaniSemi,
  body: rajdhaniSemi,
  bodyMedium: rajdhaniMedium,
};

/* Lazily-created singletons: geometries/materials/textures are shared across all rooms. */
const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

function canvasTexture(size, draw, { repeat } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  return tex;
}

/** Soft radial glow used for fake light pools under portals and props. */
export const glowTexture = () =>
  once("glowTex", () =>
    canvasTexture(128, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.35, "rgba(255,255,255,0.35)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    })
  );

/** Metallic deck plating with panel seams (tiling). */
export const deckTexture = (repeat) =>
  once(`deckTex-${repeat}`, () =>
    canvasTexture(
      512,
      (ctx, s) => {
        ctx.fillStyle = "#0B141D";
        ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 900; i++) {
          const v = 18 + Math.random() * 14;
          ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},0.35)`;
          ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
        }
        ctx.strokeStyle = "#07090d";
        ctx.lineWidth = 6;
        ctx.strokeRect(0, 0, s, s);
        ctx.strokeStyle = "#0b0e13";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s / 2, 0);
        ctx.lineTo(s / 2, s);
        ctx.moveTo(0, s / 2);
        ctx.lineTo(s, s / 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(90,140,170,0.18)";
        ctx.lineWidth = 1;
        ctx.strokeRect(8, 8, s - 16, s - 16);
      },
      { repeat }
    )
  );

/** Concentric rings + spokes for the circular hub floor (emissive map). */
export const hubFloorGlowTexture = () =>
  once("hubFloorGlow", () =>
    canvasTexture(1024, (ctx, s) => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, s, s);
      const c = s / 2;
      ctx.strokeStyle = "rgba(54,217,232,0.55)";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(c, c, 0.22 * c, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c, c, 0.72 * c, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    })
  );

/** Tiling line grid for room floors (emissive map). */
export const gridGlowTexture = (repeat) =>
  once(`gridGlow-${repeat}`, () =>
    canvasTexture(
      256,
      (ctx, s) => {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, s, s);
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        [[0, 0], [s, 0], [0, s], [s, s]].forEach(([x, y]) => ctx.fillRect(x - 5, y - 5, 10, 10));
      },
      { repeat }
    )
  );

/** Horizontal scanlines overlaid on holographic screens. */
export const scanlineTexture = () =>
  once("scanTex", () => {
    const t = canvasTexture(64, (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(0, y, s, 1);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 24);
    return t;
  });

export const geo = {
  box: () => once("g-box", () => new THREE.BoxGeometry(1, 1, 1)),
  plane: () => once("g-plane", () => new THREE.PlaneGeometry(1, 1)),
  cylinder: () => once("g-cyl", () => new THREE.CylinderGeometry(1, 1, 1, 48)),
  hex: () => once("g-hex", () => new THREE.CylinderGeometry(1, 1, 1, 6)),
  torus: () => once("g-torus", () => new THREE.TorusGeometry(1, 0.04, 12, 96)),
  thinTorus: () => once("g-ttorus", () => new THREE.TorusGeometry(1, 0.015, 8, 96)),
  sphere: () => once("g-sphere", () => new THREE.SphereGeometry(1, 32, 16)),
  ico: () => once("g-ico", () => new THREE.IcosahedronGeometry(1, 1)),
  circle: () => once("g-circle", () => new THREE.CircleGeometry(1, 64)),
  /** Fixed-thickness ring for large radii (scaling the unit torus would thicken the tube too). */
  ring: (radius, tube = 0.04) =>
    once(`g-ring-${radius}-${tube}`, () => new THREE.TorusGeometry(radius, tube, 8, Math.max(64, Math.round(radius * 12)))),
};

export const mat = {
  hull: () =>
    once("m-hull", () => new THREE.MeshStandardMaterial({ color: "#111E29", metalness: 0.72, roughness: 0.42 })),
  ceiling: () =>
    once("m-ceiling", () => new THREE.MeshStandardMaterial({ color: "#0B141D", metalness: 0.25, roughness: 0.86 })),
  wall: () =>
    once("m-wall", () => new THREE.MeshStandardMaterial({ color: "#15202B", metalness: 0.4, roughness: 0.58 })),
  hullDark: () =>
    once("m-hullDark", () => new THREE.MeshStandardMaterial({ color: "#0B141D", metalness: 0.66, roughness: 0.48 })),
  trim: () =>
    once("m-trim", () => new THREE.MeshStandardMaterial({ color: "#7895AA", metalness: 0.82, roughness: 0.32 })),
  accent: () =>
    once(
      "m-accent",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#0B141D",
          emissive: "#36D9E8",
          emissiveIntensity: 0.45,
          metalness: 0.45,
          roughness: 0.38,
        })
    ),
  glass: () =>
    once(
      "m-glass",
      () =>
        new THREE.MeshPhysicalMaterial({
          color: "#0b1a2a",
          metalness: 0.1,
          roughness: 0.05,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
        })
    ),
  /** Restrained accent strip. One material per colour, shared by every room. */
  neon: (color) =>
    once(
      `m-neon-${color}`,
      () =>
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.42,
          metalness: 0.4,
          roughness: 0.4,
        })
    ),
  holo: (color, opacity = 0.16) =>
    once(
      `m-holo-${color}-${opacity}`,
      () =>
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
        })
    ),
  glow: (color, opacity = 0.55) =>
    once(
      `m-glow-${color}-${opacity}`,
      () =>
        new THREE.MeshBasicMaterial({
          map: glowTexture(),
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
        })
    ),
  wire: (color, opacity = 0.5) =>
    once(
      `m-wire-${color}-${opacity}`,
      () =>
        new THREE.MeshBasicMaterial({
          color,
          wireframe: true,
          transparent: true,
          opacity,
          toneMapped: false,
          depthWrite: false,
        })
    ),
};
