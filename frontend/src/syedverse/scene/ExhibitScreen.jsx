import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EXHIBIT_SCREEN } from "../layouts";
import { input } from "../input";
import { geo, mat } from "./assets";

const COLOR = "#36D9E8";
const TEX_W = 1536;
const TEX_H = 1024;
const PAD = 64;

function wrapText(ctx, text, maxWidth) {
  if (!text) return [];
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function layoutBlocks(ctx, blocks, maxWidth) {
  const out = [];
  let y = 0;
  const push = (kind, lines, size, color, extra = 0, leading = 1.35) => {
    const h = lines.length * size * leading + extra;
    out.push({ kind, lines, size, color, y, h, extra });
    y += h;
  };

  for (const block of blocks) {
    if (block.kind === "lead") {
      ctx.font = "500 30px Inter, Segoe UI, sans-serif";
      push("text", wrapText(ctx, block.text, maxWidth), 30, "#d5e4ef", 18);
    } else if (block.kind === "dates") {
      ctx.font = "500 28px Inter, Segoe UI, sans-serif";
      push("text", wrapText(ctx, block.text, maxWidth), 28, "#93a7b7", 22);
    } else if (block.kind === "label") {
      ctx.font = "700 24px Inter, Segoe UI, sans-serif";
      push("text", wrapText(ctx, block.text, maxWidth), 24, COLOR, 10);
    } else if (block.kind === "copy") {
      ctx.font = "500 28px Inter, Segoe UI, sans-serif";
      push("text", wrapText(ctx, block.text, maxWidth), 28, "#d5e4ef", 14);
    } else if (block.kind === "related") {
      ctx.font = "500 24px Inter, Segoe UI, sans-serif";
      push("text", wrapText(ctx, block.text, maxWidth), 24, "#93a7b7", 16);
    } else if (block.kind === "bullet") {
      ctx.font = "500 28px Inter, Segoe UI, sans-serif";
      push("bullet", wrapText(ctx, block.text, maxWidth - 36), 28, "#d5e4ef", 14);
    } else if (block.kind === "card") {
      ctx.font = "700 32px Inter, Segoe UI, sans-serif";
      const title = wrapText(ctx, block.title, maxWidth - 48);
      const tag = block.tag ? wrapText(ctx, block.tag, maxWidth - 48) : [];
      ctx.font = "500 26px Inter, Segoe UI, sans-serif";
      const body = wrapText(ctx, block.body, maxWidth - 48);
      const note = wrapText(ctx, block.footnote, maxWidth - 48);
      const h = 28 + title.length * 40 + tag.length * 28 + body.length * 34 + note.length * 30 + 28;
      out.push({ kind: "card", title, tag, body, note, y, h });
      y += h + 16;
    }
  }
  return { items: out, height: y };
}

function paint(ctx, { active, dim, eyebrow, title, meta, previewLines, blocks, scroll }) {
  const w = TEX_W;
  const h = TEX_H;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = active ? "#071018" : "#0a1218";
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = dim ? 0.38 : 1;

  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  let y = 48;
  if (eyebrow) {
    ctx.fillStyle = COLOR;
    ctx.font = "700 24px Inter, Segoe UI, sans-serif";
    ctx.fillText(eyebrow, PAD, y);
    y += 36;
  }
  ctx.fillStyle = "#f4fbff";
  ctx.font = "700 52px Inter, Segoe UI, sans-serif";
  const titleLines = wrapText(ctx, title, w - PAD * 2);
  for (const line of titleLines) {
    ctx.fillText(line, PAD, y);
    y += 60;
  }
  if (meta) {
    ctx.fillStyle = "#c5d6e3";
    ctx.font = "500 28px Inter, Segoe UI, sans-serif";
    for (const line of wrapText(ctx, meta, w - PAD * 2)) {
      ctx.fillText(line, PAD, y);
      y += 36;
    }
  }

  y += 18;
  ctx.strokeStyle = "rgba(54, 217, 232, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(w - PAD, y);
  ctx.stroke();
  const headerBottom = y + 22;
  const bodyTop = headerBottom;
  const bodyH = h - bodyTop - 36;
  const maxWidth = w - PAD * 2 - (active ? 28 : 0);

  if (!active) {
    ctx.fillStyle = "#cfe3f5";
    ctx.font = "500 28px Inter, Segoe UI, sans-serif";
    let py = bodyTop;
    for (const line of previewLines) {
      for (const wrapped of wrapText(ctx, line, maxWidth)) {
        ctx.fillText(wrapped, PAD, py);
        py += 38;
        if (py > h - 40) break;
      }
    }
    ctx.globalAlpha = 1;
    return { maxScroll: 0, bodyTop, bodyH };
  }

  const laid = layoutBlocks(ctx, blocks, maxWidth);
  const maxScroll = Math.max(0, laid.height - bodyH + 8);
  const scrollY = THREE.MathUtils.clamp(scroll, 0, maxScroll);

  ctx.save();
  ctx.beginPath();
  ctx.rect(PAD - 8, bodyTop, maxWidth + 16, bodyH);
  ctx.clip();

  for (const item of laid.items) {
    const iy = bodyTop + item.y - scrollY;
    if (iy + item.h < bodyTop || iy > bodyTop + bodyH) continue;
    if (item.kind === "card") {
      ctx.fillStyle = "#0b141d";
      ctx.strokeStyle = "rgba(120, 149, 170, 0.28)";
      ctx.lineWidth = 2;
      roundRect(ctx, PAD, iy, maxWidth, item.h, 16);
      ctx.fill();
      ctx.stroke();
      let ty = iy + 20;
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 32px Inter, Segoe UI, sans-serif";
      for (const line of item.title) {
        ctx.fillText(line, PAD + 24, ty);
        ty += 40;
      }
      if (item.tag?.length) {
        ctx.fillStyle = COLOR;
        ctx.font = "700 20px Inter, Segoe UI, sans-serif";
        for (const line of item.tag) {
          ctx.fillText(line, PAD + 24, ty);
          ty += 28;
        }
      }
      ctx.fillStyle = "#d5e4ef";
      ctx.font = "500 26px Inter, Segoe UI, sans-serif";
      for (const line of item.body) {
        ctx.fillText(line, PAD + 24, ty);
        ty += 34;
      }
      ctx.fillStyle = "#93a7b7";
      ctx.font = "500 22px Inter, Segoe UI, sans-serif";
      for (const line of item.note) {
        ctx.fillText(line, PAD + 24, ty);
        ty += 30;
      }
    } else if (item.kind === "bullet") {
      ctx.fillStyle = COLOR;
      ctx.beginPath();
      ctx.arc(PAD + 8, iy + 14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = item.color;
      ctx.font = `500 ${item.size}px Inter, Segoe UI, sans-serif`;
      item.lines.forEach((line, i) => ctx.fillText(line, PAD + 28, iy + i * item.size * 1.35));
    } else {
      ctx.fillStyle = item.color;
      ctx.font = `${item.color === COLOR ? 700 : 500} ${item.size}px Inter, Segoe UI, sans-serif`;
      item.lines.forEach((line, i) => ctx.fillText(line, PAD, iy + i * item.size * 1.35));
    }
  }
  ctx.restore();

  if (maxScroll > 0) {
    const trackX = w - 36;
    const trackH = bodyH;
    ctx.fillStyle = "#0b141d";
    roundRect(ctx, trackX, bodyTop, 12, trackH, 6);
    ctx.fill();
    const thumbH = Math.max(48, trackH * (bodyH / (laid.height + 8)));
    const thumbY = bodyTop + (trackH - thumbH) * (scrollY / maxScroll);
    ctx.fillStyle = COLOR;
    roundRect(ctx, trackX, thumbY, 12, thumbH, 6);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  return { maxScroll, bodyTop, bodyH };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Front-facing exhibition display. Copy is painted onto the screen mesh so it stays
 * readable after the inspect camera zooms in (no CSS3D overlay).
 */
export default function ExhibitScreen({
  active = false,
  dim = false,
  eyebrow,
  title,
  meta,
  previewLines = [],
  blocks = [],
  onSelect,
}) {
  const { width, height, localY, localZ = 0, tilt } = EXHIBIT_SCREEN;
  const gl = useThree((s) => s.gl);
  const scroll = useRef(0);
  const metrics = useRef({ maxScroll: 0, bodyTop: 0, bodyH: TEX_H });
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = TEX_W;
    c.height = TEX_H;
    return c;
  }, []);
  const texture = useMemo(() => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }, [canvas]);

  const redraw = () => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    metrics.current = paint(ctx, {
      active,
      dim,
      eyebrow,
      title,
      meta,
      previewLines,
      blocks,
      scroll: scroll.current,
    }) ?? metrics.current;
    texture.needsUpdate = true;
  };

  useLayoutEffect(() => {
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  }, [gl, texture]);

  const contentKey = `${active}|${dim}|${eyebrow}|${title}|${meta}|${previewLines.join("\n")}|${JSON.stringify(blocks)}`;

  useLayoutEffect(() => {
    scroll.current = 0;
    redraw();
  }, [contentKey]);

  useEffect(() => {
    if (!active) return undefined;
    const handler = (delta) => {
      if (metrics.current.maxScroll <= 0) return;
      scroll.current = THREE.MathUtils.clamp(scroll.current + delta * 0.85, 0, metrics.current.maxScroll);
      redraw();
    };
    input.exhibitWheel = handler;
    return () => {
      if (input.exhibitWheel === handler) input.exhibitWheel = null;
    };
  }, [active, contentKey]);

  useEffect(() => () => {
    texture.dispose();
    input.overExhibit = false;
    input.exhibitWheel = null;
  }, [texture]);

  const setOver = (on) => {
    input.overExhibit = on;
  };

  const onWheel = (e) => {
    e.stopPropagation();
    setOver(true);
    if (!active || metrics.current.maxScroll <= 0) return;
    const delta = e.deltaY ?? e.nativeEvent?.deltaY ?? 0;
    scroll.current = THREE.MathUtils.clamp(scroll.current + delta * 0.85, 0, metrics.current.maxScroll);
    redraw();
  };

  return (
    <group position={[0, localY, localZ]} rotation={[tilt, 0, 0]}>
      <mesh geometry={geo.box()} material={mat.hullDark()} position={[0, 0, -0.035]} scale={[width + 0.16, height + 0.16, 0.05]} />
      <mesh geometry={geo.plane()} material={mat.hull()} position={[0, 0, -0.006]} scale={[width + 0.04, height + 0.04, 1]} />
      <mesh
        geometry={geo.plane()}
        position={[0, 0, 0.008]}
        scale={[width, height, 1]}
        onPointerOver={() => setOver(true)}
        onPointerOut={() => setOver(false)}
        onWheel={onWheel}
        onClick={(e) => {
          e.stopPropagation();
          if (!active) onSelect?.();
        }}
      >
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.plane()} material={mat.neon(dim ? "#2a333c" : COLOR)} position={[0, -height / 2 - 0.07, 0.006]} scale={[width + 0.12, 0.018, 1]} />
    </group>
  );
}
