const BODY_RADIUS = 0.45;

/**
 * Push a point (x, z) out of every solid collider, then clamp it to the walkable bounds.
 * Two passes are enough for the sparse layouts used here.
 */
export function resolveCollisions(x, z, layout) {
  for (let pass = 0; pass < 2; pass++) {
    for (const c of layout.colliders) {
      if (c.type === "circle") {
        const dx = x - c.x;
        const dz = z - c.z;
        const min = c.r + BODY_RADIUS;
        const d2 = dx * dx + dz * dz;
        if (d2 < min * min) {
          const d = Math.sqrt(d2) || 0.0001;
          x = c.x + (dx / d) * min;
          z = c.z + (dz / d) * min;
        }
      } else if (c.type === "box") {
        const px = Math.max(c.minX, Math.min(x, c.maxX));
        const pz = Math.max(c.minZ, Math.min(z, c.maxZ));
        const dx = x - px;
        const dz = z - pz;
        const d2 = dx * dx + dz * dz;
        if (d2 < BODY_RADIUS * BODY_RADIUS) {
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            x = px + (dx / d) * BODY_RADIUS;
            z = pz + (dz / d) * BODY_RADIUS;
          } else {
            // Centre inside the box: exit through the nearest face.
            const exits = [
              [c.minX - BODY_RADIUS - x, 0],
              [c.maxX + BODY_RADIUS - x, 0],
              [0, c.minZ - BODY_RADIUS - z],
              [0, c.maxZ + BODY_RADIUS - z],
            ].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
            x += exits[0][0];
            z += exits[0][1];
          }
        }
      }
    }
    const b = layout.bounds;
    if (b.type === "circle") {
      const d = Math.hypot(x, z);
      if (d > b.r) {
        x = (x / d) * b.r;
        z = (z / d) * b.r;
      }
    } else {
      x = Math.max(b.minX, Math.min(b.maxX, x));
      z = Math.max(b.minZ, Math.min(b.maxZ, z));
    }
  }
  return [x, z];
}
