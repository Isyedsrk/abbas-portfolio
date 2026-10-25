import { useLayoutEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HUB_RADIUS } from "../layouts";

const CITY_SRC = "/images/hub-city.png";
const FALLBACK_ASPECT = 1672 / 941;
/** Front-facing arc. Wide enough for hub orbit, narrow enough to keep the still sharp. */
const THETA_LENGTH = 2.55;
const CITY_RADIUS = HUB_RADIUS + 6;
const WINDOW_LOW = 1.55;
const WINDOW_HIGH = 9.6;
/** v of the skyline (bridges / ring / tower bodies) on the source image, from the bottom. */
const SKYLINE_V = 0.52;

/**
 * One exterior mesh, mapped at the photograph's native aspect. The Hub windows
 * crop it; the image is never stretched to fill the opening.
 */
function HubCity() {
  const map = useTexture(CITY_SRC);
  const { gl } = useThree();

  useLayoutEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.generateMipmaps = true;
    map.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
    map.needsUpdate = true;
  }, [map, gl]);

  const { height, y, thetaStart } = useMemo(() => {
    const img = map.image;
    const aspect = img?.width && img?.height ? img.width / img.height : FALLBACK_ASPECT;
    const height = (CITY_RADIUS * THETA_LENGTH) / aspect;
    const windowMid = (WINDOW_LOW + WINDOW_HIGH) / 2;
    const y = windowMid - SKYLINE_V * height + height / 2;
    // Three.js cylinders: theta 0 is +Z, π is −Z (the default hub view).
    const thetaStart = Math.PI - THETA_LENGTH / 2;
    return { height, y, thetaStart };
  }, [map]);

  const cityMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map,
        color: new THREE.Color(0.58, 0.62, 0.7),
        side: THREE.BackSide,
        fog: false,
        toneMapped: false,
      }),
    [map]
  );

  const duskMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#070c14",
        side: THREE.BackSide,
        fog: false,
        toneMapped: false,
      }),
    []
  );

  useLayoutEffect(
    () => () => {
      cityMat.dispose();
      duskMat.dispose();
    },
    [cityMat, duskMat]
  );

  return (
    <group name="hub-city">
      <mesh position={[0, 4.2, 0]} material={duskMat}>
        <cylinderGeometry args={[CITY_RADIUS + 2, CITY_RADIUS + 2, 16, 48, 1, true]} />
      </mesh>
      <mesh position={[0, y, 0]} material={cityMat} scale={[-1, 1, 1]}>
        <cylinderGeometry args={[CITY_RADIUS, CITY_RADIUS, height, 96, 1, true, thetaStart, THETA_LENGTH]} />
      </mesh>
    </group>
  );
}

export default HubCity;
