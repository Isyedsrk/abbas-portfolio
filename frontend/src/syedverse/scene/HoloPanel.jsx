import { Text } from "@react-three/drei";
import { FONTS, geo, mat, scanlineTexture } from "./assets";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Holographic information panel rendered in 3D (depth-correct, unlike DOM overlays).
 * Keep copy short here; full readable content lives in the 2D DepartmentPanel.
 */
export default function HoloPanel({
  position = [0, 0, 0],
  rotY = 0,
  width = 3,
  height = 2,
  color = "#22d3ee",
  eyebrow,
  title,
  lines = [],
  footer,
  titleGap,
  dim = false,
  children,
}) {
  const scan = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: scanlineTexture(),
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        toneMapped: false,
        color,
      }),
    [color]
  );
  useEffect(() => () => scan.dispose(), [scan]);

  const pad = 0.16;
  const left = -width / 2 + pad;
  const top = height / 2 - pad;
  const opacity = dim ? 0.3 : 1;
  const titleSize = Math.min(0.26, width / 14);
  // Orbitron averages ~0.8em per glyph; estimate wrapped lines so body text clears the title.
  const charsPerLine = Math.max(1, Math.floor((width - pad * 2) / (titleSize * 0.8)));
  const titleLines = title ? Math.ceil(title.length / charsPerLine) : 0;
  const gap = titleGap ?? titleLines * titleSize * 1.15 + 0.14;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={geo.plane()} material={mat.holo(color, dim ? 0.05 : 0.11)} scale={[width, height, 1]} />
      <mesh geometry={geo.plane()} material={scan} position={[0, 0, 0.002]} scale={[width, height, 1]} />
      {/* Corner brackets */}
      {[
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([sx, sy]) => (
        <group key={`${sx}${sy}`} position={[(sx * width) / 2, (sy * height) / 2, 0.004]}>
          <mesh geometry={geo.plane()} material={mat.neon(color)} position={[-sx * 0.12, 0, 0]} scale={[0.26, 0.025, 1]} />
          <mesh geometry={geo.plane()} material={mat.neon(color)} position={[0, -sy * 0.12, 0]} scale={[0.025, 0.26, 1]} />
        </group>
      ))}
      <mesh geometry={geo.plane()} material={mat.neon(color)} position={[0, -height / 2 - 0.05, 0]} scale={[width * 0.6, 0.02, 1]} />

      {eyebrow ? (
        <Text font={FONTS.display} fontSize={0.11} letterSpacing={0.18} color={color} fillOpacity={opacity} position={[left, top, 0.01]} anchorX="left" anchorY="top">
          {eyebrow.toUpperCase()}
        </Text>
      ) : null}
      {title ? (
        <Text
          font={FONTS.display}
          fontSize={titleSize}
          color="#f1f8ff"
          fillOpacity={opacity}
          maxWidth={width - pad * 2}
          lineHeight={1.15}
          position={[left, top - (eyebrow ? 0.2 : 0), 0.01]}
          anchorX="left"
          anchorY="top"
        >
          {title}
        </Text>
      ) : null}
      {lines.length ? (
        <Text
          font={FONTS.bodyMedium}
          fontSize={0.155}
          color="#cfe3f5"
          fillOpacity={dim ? 0.3 : 0.92}
          maxWidth={width - pad * 2}
          lineHeight={1.35}
          position={[left, top - (eyebrow ? 0.2 : 0) - (title ? gap : 0), 0.01]}
          anchorX="left"
          anchorY="top"
        >
          {lines.join("\n")}
        </Text>
      ) : null}
      {footer ? (
        <Text font={FONTS.display} fontSize={0.1} letterSpacing={0.14} color={color} fillOpacity={opacity} position={[left, -height / 2 + pad, 0.01]} anchorX="left" anchorY="bottom">
          {footer.toUpperCase()}
        </Text>
      ) : null}
      {children}
    </group>
  );
}
