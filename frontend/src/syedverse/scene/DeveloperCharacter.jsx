import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { HUB_ORBIT_LIMIT } from "../layouts";
import { useStore } from "../store";
import SafeBoundary from "../SafeBoundary";

const SUIT_URL = "/models/developer-suit.glb";
const SUIT_HEIGHT = 1.72;
const viewDir = new THREE.Vector3();
const charWorld = new THREE.Vector3();
const Y_AXIS = new THREE.Vector3(0, 1, 0);
/** Ignore near-vertical camera poses so yaw does not flip when the XZ vector is tiny. */
const FACE_DEADZONE_SQ = 0.06 * 0.06;

function restArms(scene) {
  if (scene.userData.armsRested) return;
  const left = scene.getObjectByName("LeftArm_013");
  const right = scene.getObjectByName("RightArm_039");
  if (left) left.rotateX(1.35);
  if (right) right.rotateX(1.35);
  scene.userData.armsRested = true;
}

function resetSuitTransform(scene) {
  scene.position.set(0, 0, 0);
  scene.rotation.set(0, 0, 0);
  scene.quaternion.identity();
  scene.scale.set(1, 1, 1);
  scene.updateMatrix();
}

/**
 * Fit is cached on the shared GLTF. Measuring again after a remount would include the
 * last primitive scale and shrink the man each time the Hub is re-entered.
 */
function fitSuit(scene) {
  if (scene.userData.suitFit) return scene.userData.suitFit;
  resetSuitTransform(scene);
  restArms(scene);
  scene.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const scale = SUIT_HEIGHT / (size.y || 1);
  const center = box.getCenter(new THREE.Vector3());
  scene.userData.suitFit = {
    scale,
    position: [-center.x * scale, -box.min.y * scale, -center.z * scale],
  };
  return scene.userData.suitFit;
}

function SuitModel() {
  const { scene } = useGLTF(SUIT_URL);
  const fit = useMemo(() => fitSuit(scene), [scene]);
  return <primitive object={scene} scale={fit.scale} position={fit.position} />;
}

function rememberRest(bone) {
  if (!bone) return null;
  if (!bone.userData.restQuat) bone.userData.restQuat = bone.quaternion.clone();
  return bone.userData.restQuat;
}

/**
 * Horizontal yaw that keeps the suit's back toward the camera.
 * The suit's bind-pose forward is +Z. Facing the camera look direction
 * (away from the camera) is yaw = atan2(-toCam.x, -toCam.z).
 */
function yawAwayFromCamera(camera, object, previous) {
  object.getWorldPosition(charWorld);
  const dx = camera.position.x - charWorld.x;
  const dz = camera.position.z - charWorld.z;
  if (dx * dx + dz * dz < FACE_DEADZONE_SQ) return previous;
  return Math.atan2(-dx, -dz);
}

/**
 * Single suited developer. The GLTF scene is shared, so only one instance may mount at a time.
 *
 * `followCamera`:
 *   "hub"    — small yaw around a rest pose (portal arc).
 *   "orbit"  — always turn so the camera stays behind the character (full 360°).
 */
export default function DeveloperCharacter({
  position = [0, 0, 0],
  scale = 0.6,
  faceYaw = Math.PI,
  followCamera = false,
  lit = true,
}) {
  const reduce = useStore((s) => s.settings.reducedMotion);
  const { camera } = useThree();
  const root = useRef();
  const current = useRef(new THREE.Quaternion().setFromAxisAngle(Y_AXIS, followCamera === "orbit" ? 0 : faceYaw));
  const target = useRef(new THREE.Quaternion());
  const euler = useRef(new THREE.Euler(0, followCamera === "orbit" ? 0 : faceYaw, 0, "YXZ"));
  const lastYaw = useRef(followCamera === "orbit" ? 0 : faceYaw);
  const bindRoot = (node) => {
    root.current = node;
    if (!node) return;
    node.quaternion.copy(current.current);
  };

  useLayoutEffect(() => {
    const yaw = followCamera === "orbit" ? lastYaw.current : faceYaw;
    current.current.setFromAxisAngle(Y_AXIS, yaw);
    root.current?.quaternion.copy(current.current);
  }, [faceYaw, followCamera, position[0], position[1], position[2]]);

  useFrame((_, rawDt) => {
    const g = root.current;
    if (!g) return;
    const dt = Math.min(rawDt, 0.05);

    if (followCamera === "orbit") {
      const yaw = yawAwayFromCamera(camera, g, lastYaw.current);
      lastYaw.current = yaw;
      euler.current.set(0, yaw, 0);
      target.current.setFromEuler(euler.current);
      current.current.slerp(target.current, reduce ? 1 : 1 - Math.exp(-8 * dt));
      g.quaternion.copy(current.current);
      return;
    }

    if (followCamera !== "hub" && followCamera !== true) {
      g.quaternion.copy(current.current);
      return;
    }

    camera.getWorldDirection(viewDir);
    const heading = Math.atan2(viewDir.x, viewDir.z);
    const delta = THREE.MathUtils.clamp(
      Math.atan2(Math.sin(heading - faceYaw), Math.cos(heading - faceYaw)),
      -HUB_ORBIT_LIMIT,
      HUB_ORBIT_LIMIT
    );
    euler.current.set(0, faceYaw + delta, 0);
    target.current.setFromEuler(euler.current);
    current.current.slerp(target.current, reduce ? 1 : 1 - Math.exp(-4.2 * dt));
    g.quaternion.copy(current.current);

    const nod = THREE.MathUtils.clamp(-viewDir.y * 0.4, -0.14, 0.16);
    const headRest = rememberRest(g.getObjectByName("Head_08"));
    const chestRest = rememberRest(g.getObjectByName("Spine2_04"));
    const head = g.getObjectByName("Head_08");
    const chest = g.getObjectByName("Spine2_04");
    if (head && headRest) {
      head.quaternion.copy(headRest);
      head.rotateX(nod);
    }
    if (chest && chestRest) {
      chest.quaternion.copy(chestRest);
      chest.rotateX(nod * 0.28);
    }
  });

  return (
    <group ref={bindRoot} position={position} scale={scale}>
      <Suspense fallback={null}>
        <SafeBoundary fallback={null}>
          <SuitModel />
        </SafeBoundary>
      </Suspense>
      {lit ? (
        <>
          <directionalLight position={[0, 3.2, -2.4]} intensity={1.15} color="#eaf2f7" />
          <directionalLight position={[0, 2.2, 3.2]} intensity={0.4} color="#36d9e8" />
        </>
      ) : null}
    </group>
  );
}

useGLTF.preload(SUIT_URL);
