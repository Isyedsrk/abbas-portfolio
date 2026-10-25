import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { FaBriefcase, FaEnvelope, FaFolderOpen, FaHome, FaTools, FaUser } from "react-icons/fa";
import * as THREE from "three";
import { PALETTE, geo, mat } from "./assets";
import { useInteractable } from "./InteractionManager";
import { getState, setState, useStore } from "../store";
import { input } from "../input";

const ICONS = {
  about: FaUser,
  projects: FaFolderOpen,
  skills: FaTools,
  experience: FaBriefcase,
  contact: FaEnvelope,
};

/** Original department gateway hues. The station itself stays on the shared cyan palette. */
const PORTAL_COLORS = {
  about: "#38bdf8",
  projects: "#fb923c",
  skills: "#4ade80",
  experience: "#a78bfa",
  contact: "#f87171",
};

const arcWide = new THREE.TorusGeometry(1, 0.013, 8, 72, Math.PI * 1.35);
const arcNarrow = new THREE.TorusGeometry(1, 0.008, 6, 56, Math.PI * 0.7);
const emberGeo = new THREE.SphereGeometry(1, 8, 6);

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Circular vortex restored from the earlier gateway, with spiral arms and a bright rim. */
const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uFocus;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);

    float swirl = sin(a * 5.0 + r * 14.0 - uTime * 2.2) * 0.5 + 0.5;
    float spiral = sin(a * 7.0 - log(max(r, 0.04)) * 6.0 + uTime * 1.5) * 0.5 + 0.5;
    float streaks = pow(abs(sin(a * 16.0 + uTime * 0.7)), 10.0);
    streaks *= smoothstep(0.12, 0.55, r) * (1.0 - smoothstep(0.88, 1.0, r));
    float rings = sin(r * 30.0 - uTime * 3.0) * 0.5 + 0.5;
    float rim = smoothstep(0.68, 0.94, r) * (1.0 - smoothstep(0.94, 1.0, r));
    float edge = smoothstep(1.0, 0.86, r);
    float core = pow(1.0 - r, 2.5);

    float intensity = (
      0.16
      + 0.42 * swirl * (1.0 - r)
      + 0.28 * spiral * (1.0 - r * 0.45)
      + 0.16 * rings * r
      + streaks * 0.55
      + rim * 1.05
      + core * 0.9
    ) * (0.78 + uFocus * 0.5);

    vec3 col = mix(uColor, vec3(1.0), rim * 0.55 + core * 0.4);
    gl_FragColor = vec4(col * intensity, edge * clamp(intensity, 0.0, 1.0));
  }
`;

function makeVortex(color) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uFocus: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

function RingEmbers({ radius, color, count, paused }) {
  const mesh = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color, toneMapped: false }), [color]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = paused ? 0 : clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const base = (i / count) * Math.PI * 2;
      const a = base + t * (i % 2 === 0 ? 0.32 : -0.22);
      const rad = radius * (0.97 + (i % 3) * 0.045);
      dummy.position.set(Math.cos(a) * rad, Math.sin(a) * rad, Math.sin(base * 2.0 + t * 1.6) * 0.05);
      dummy.scale.setScalar(0.016 + (i % 4) * 0.007);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[emberGeo, material, count]} frustumCulled={false} />;
}

/**
 * Department gateway, activated by clicking (`onClick`) or, while exploring, by walking up to it
 * and pressing E (`onEnter`). Labels stay in HTML so they stay sharp over the vortex.
 */
export default function Portal({ id, deptId, position, rotY = 0, color, label, verb = "Enter", onEnter, onClick, size = 1.05, hideLabel = false }) {
  const ringOuter = useRef();
  const ringInner = useRef();
  const arcs = useRef();
  const gyro = useRef();
  const visual = useRef();
  const { gl, size: view } = useThree();
  const quality = useStore((s) => s.settings.quality);
  const reduce = useStore((s) => s.settings.reducedMotion);
  const isFocused = useStore((s) => s.focused?.id === id || (deptId && s.hoveredPortal === deptId));
  const covered = useStore((s) => Boolean((s.panel && !s.panel.dock) || s.paused));
  const busy = useStore((s) => s.cameraBusy || s.transitioning);
  const clickable = Boolean(onClick) && !covered && !busy;
  const compact = view.width < 820;
  const portalColor = (deptId && PORTAL_COLORS[deptId]) || color || PALETTE.accent;

  const surface = useMemo(() => makeVortex(portalColor), [portalColor]);
  const depth = useMemo(() => makeVortex(portalColor), [portalColor]);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: portalColor, toneMapped: false }), [portalColor]);
  const filament = useMemo(() => {
    const c = new THREE.Color(portalColor).lerp(new THREE.Color("#ffffff"), 0.45);
    return new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0.9 });
  }, [portalColor]);
  const hitMat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), []);
  useEffect(
    () => () => {
      surface.dispose();
      depth.dispose();
      ringMat.dispose();
      filament.dispose();
      hitMat.dispose();
    },
    [surface, depth, ringMat, filament, hitMat]
  );
  useEffect(() => {
    if (!clickable) gl.domElement.style.cursor = "";
    return () => {
      gl.domElement.style.cursor = "";
    };
  }, [gl, clickable]);

  const forward = [Math.sin(rotY), Math.cos(rotY)];
  useInteractable({
    id,
    position: [position[0] + forward[0] * 1.2, 1.6, position[2] + forward[1] * 1.2],
    radius: 3.2,
    label,
    verb,
    color: portalColor,
    onInteract: onEnter,
  });

  useFrame((_, dt) => {
    const still = getState().settings.reducedMotion;
    const focus = surface.uniforms.uFocus;
    focus.value += ((isFocused ? 1 : 0) - focus.value) * Math.min(1, dt * 6);
    depth.uniforms.uFocus.value = focus.value;
    if (!still) {
      surface.uniforms.uTime.value += dt;
      depth.uniforms.uTime.value += dt * 0.62;
      if (ringOuter.current) ringOuter.current.rotation.z += dt * 0.32;
      if (ringInner.current) ringInner.current.rotation.z -= dt * 0.58;
      if (arcs.current) arcs.current.rotation.z += dt * 0.24;
      if (gyro.current) gyro.current.rotation.z -= dt * 0.4;
    }
    if (visual.current) visual.current.scale.setScalar(1 + focus.value * 0.035);
  });

  const radius = size * 1.12;
  const cy = radius + 0.12;
  const labelLift = radius + 0.72;
  const labelY = cy + labelLift;
  const Icon = (deptId && ICONS[deptId]) || FaHome;
  const embers = quality === "high" ? 22 : 10;

  const hover = (on) => (e) => {
    if (!clickable) return;
    e.stopPropagation();
    gl.domElement.style.cursor = on ? "pointer" : "";
    setState({ hoveredPortal: on ? deptId : null });
  };

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={geo.plane()} material={mat.glow(portalColor, 0.32)} position={[0, 0.02, 0.15]} rotation={[-Math.PI / 2, 0, 0]} scale={[radius * 2.8, radius * 2.8, 1]} />

      <group ref={visual} position={[0, cy, 0]}>
        <mesh geometry={geo.torus()} material={mat.hullDark()} scale={radius * 1.02} />
        <mesh geometry={geo.circle()} material={depth} position={[0, 0, -0.05]} scale={radius * 0.9} />
        <mesh geometry={geo.circle()} material={surface} scale={radius * 0.9} />

        <mesh ref={ringOuter} geometry={geo.torus()} material={ringMat} scale={radius} />
        <mesh ref={ringInner} geometry={geo.thinTorus()} material={filament} scale={radius * 0.78} />

        <group ref={gyro} scale={radius * 1.1}>
          <mesh geometry={geo.thinTorus()} material={ringMat} rotation={[0.42, 0.08, 0]} />
        </group>

        <group ref={arcs}>
          <mesh geometry={arcWide} material={filament} scale={radius * 1.16} />
          <mesh geometry={arcNarrow} material={ringMat} scale={radius * 1.22} rotation={[0, 0, 2.2]} />
          <mesh geometry={arcNarrow} material={filament} scale={radius * 0.7} rotation={[0, 0, 4.1]} />
        </group>

        <RingEmbers key={embers} radius={radius * 1.08} color={portalColor} count={embers} paused={reduce} />
        <pointLight color={portalColor} intensity={2.4} distance={5.5} decay={2} />
      </group>

      {hideLabel || covered ? null : (
        <Html
          position={[0, labelY, 0]}
          transform
          sprite
          center
          distanceFactor={compact ? 6 : 7}
          occlude={false}
          zIndexRange={[18, 0]}
          wrapperClass="sv-html"
          style={{ pointerEvents: "none" }}
        >
          <div className={`sv-gate${isFocused ? " is-focus" : ""}`}>
            <span className="sv-gate__icon" aria-hidden>
              <Icon />
            </span>
            <span className="sv-gate__name">{label}</span>
          </div>
        </Html>
      )}

      {clickable ? (
        <mesh
          geometry={geo.plane()}
          material={hitMat}
          position={[0, (labelY + 0.15) / 2, 0.35]}
          scale={[radius * 2.5, labelY + 0.55, 1]}
          onClick={(e) => {
            e.stopPropagation();
            if (input.pointerDragged) return;
            onClick();
          }}
          onPointerOver={hover(true)}
          onPointerOut={hover(false)}
        />
      ) : null}
    </group>
  );
}
