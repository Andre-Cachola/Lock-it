"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { easing } from "maath";
import { BOX, COLORS, PART_LABELS, type BoxState, type LabelEls, range, smooth } from "@/lib/locker";
import { doorTexture, tapTexture } from "./textures";

const { w: W, h: H, d: D, panel: T, door: DS, doorT: DT } = BOX;

let geo: ReturnType<typeof makeGeo> | null = null;
function makeGeo() {
  return {
    topBottom: new THREE.BoxGeometry(W, T, D),
    side: new THREE.BoxGeometry(T, H - 2 * T, D),
    back: new THREE.BoxGeometry(W - 2 * T, H - 2 * T, T),
    door: new THREE.BoxGeometry(DS, DS, DT),
    handle: new THREE.BoxGeometry(0.02, 0.11, 0.024),
    tap: new THREE.BoxGeometry(0.043, 0.06, 0.006),
    mat: new THREE.BoxGeometry(W - 2 * T - 0.01, 0.008, D - T - 0.02),
    pin: new THREE.CylinderGeometry(0.012, 0.012, 0.024, 16),
    shell: new THREE.SphereGeometry(0.15, 56, 36, 0, Math.PI * 2, 0, Math.PI * 0.6),
    visor: new THREE.SphereGeometry(0.155, 48, 18, Math.PI / 2 - 0.95, 1.9, Math.PI * 0.3, Math.PI * 0.2),
    rim: new THREE.TorusGeometry(0.15 * Math.sin(Math.PI * 0.6), 0.012, 12, 64),
  };
}
const getGeo = () => (geo ??= makeGeo());

const amber = new THREE.Color(COLORS.amber);
const go = new THREE.Color(COLORS.go);
const tmp = new THREE.Vector3();

type Props = {
  n: number;
  state: BoxState;
  position?: [number, number, number];
  withHelmet?: boolean;
  labels?: LabelEls;
  onDoorClick?: (n: number) => void;
};

export function LockerBox({ n, state, position = [0, 0, 0], withHelmet = false, labels, onDoorClick }: Props) {
  const g = getGeo();
  const cur = useRef({ open: 0, explode: 0, glass: 0, helmet: 0, pull: 0, fade: 1, ajar: 0, tapMix: 0 });

  const root = useRef<THREE.Group>(null!);
  const top = useRef<THREE.Group>(null!);
  const bottom = useRef<THREE.Mesh>(null!);
  const left = useRef<THREE.Mesh>(null!);
  const right = useRef<THREE.Mesh>(null!);
  const back = useRef<THREE.Mesh>(null!);
  const doorPivot = useRef<THREE.Group>(null!);
  const mat = useRef<THREE.Mesh>(null!);
  const helmet = useRef<THREE.Group>(null!);
  const anchors = useRef<(THREE.Object3D | null)[]>([]);

  const m = useMemo(() => {
    const body = new THREE.MeshStandardMaterial({ color: COLORS.steel, roughness: 0.42, metalness: 0.55 });
    const doorFront = new THREE.MeshStandardMaterial({ map: doorTexture(n), roughness: 0.36, metalness: 0.2 });
    const doorEdge = new THREE.MeshStandardMaterial({ color: COLORS.blueEdge, roughness: 0.4, metalness: 0.2 });
    const handle = new THREE.MeshStandardMaterial({ color: "#1b1f27", roughness: 0.3, metalness: 0.8 });
    const tex = tapTexture();
    const tap = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      color: COLORS.amber,
      emissive: COLORS.amber,
      emissiveIntensity: 0.2,
      roughness: 0.5,
    });
    const rubber = new THREE.MeshStandardMaterial({ color: COLORS.rubber, roughness: 0.95 });
    const shell = new THREE.MeshPhysicalMaterial({
      color: COLORS.helmet,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
    });
    const visor = new THREE.MeshPhysicalMaterial({ color: COLORS.visor, roughness: 0.05, metalness: 0.4, clearcoat: 1 });
    const doorMats = [doorEdge, doorEdge, doorEdge, doorEdge, doorFront, doorEdge];
    return { body, doorFront, doorEdge, handle, tap, rubber, shell, visor, doorMats };
  }, [n]);

  useFrame((clock, dt) => {
    const c = cur.current;
    const s = state;
    easing.damp(c, "open", s.open, 0.32, dt);
    easing.damp(c, "explode", s.explode, 0.4, dt);
    easing.damp(c, "glass", s.glass, 0.3, dt);
    easing.damp(c, "helmet", s.helmet, 0.45, dt);
    easing.damp(c, "pull", s.pull, 0.4, dt);
    easing.damp(c, "fade", s.fade, 0.3, dt);
    easing.damp(c, "ajar", s.hover && s.open < 0.5 ? 1 : 0, 0.15, dt);
    easing.damp(c, "tapMix", s.tap === 2 ? 1 : 0, 0.2, dt);

    const e = smooth(Math.min(1, Math.max(0, c.explode)));
    root.current.position.z = position[2] + c.pull * 1.05;

    top.current.position.y = H - T / 2 + e * 0.46;
    bottom.current.position.y = T / 2 - e * 0.34;
    mat.current.position.y = T + 0.004 - e * 0.15;
    left.current.position.x = -(W / 2 - T / 2) - e * 0.46;
    right.current.position.x = W / 2 - T / 2 + e * 0.46;
    back.current.position.z = -D / 2 + T / 2 - e * 0.46;
    // taken apart, the door swings aside and floats forward so the helmet shows
    doorPivot.current.position.z = D / 2 - DT / 2 + e * 0.75;
    doorPivot.current.position.x = -DS / 2 - e * 0.55;
    doorPivot.current.rotation.y = -(c.open * 1.85 + c.ajar * 0.14) * (1 - e) + e * 0.45;
    root.current.visible = c.fade > 0.02;

    if (helmet.current) {
      const h = smooth(Math.min(1, Math.max(0, c.helmet)));
      const sc = range(c.helmet, 0.01, 0.15);
      helmet.current.visible = sc > 0.001;
      helmet.current.scale.setScalar(sc);
      helmet.current.position.set(0, T + 0.09 + (1 - h) * 0.32, (1 - h) * 0.8);
      helmet.current.rotation.y = (1 - h) * 0.9 + Math.sin(clock.clock.elapsedTime * 0.8) * 0.05 * e;
    }

    // tap zone: idle glow, pulse while reading, green once accepted
    const pulse = s.tap === 1 ? 0.7 + 0.5 * Math.sin(clock.clock.elapsedTime * 14) : 0.18;
    m.tap.emissiveIntensity = s.tap === 2 ? 0.9 : pulse;
    m.tap.color.copy(amber).lerp(go, c.tapMix);
    m.tap.emissive.copy(m.tap.color);

    // fade + see-through
    const op = (mat: THREE.Material, v: number) => {
      const t = v < 0.995;
      if (mat.transparent !== t) {
        mat.transparent = t;
        mat.needsUpdate = true;
      }
      mat.opacity = v;
      mat.depthWrite = v > 0.6;
    };
    op(m.body, c.fade * (1 - 0.82 * c.glass));
    op(m.doorFront, c.fade * (1 - 0.6 * c.glass));
    op(m.doorEdge, c.fade * (1 - 0.6 * c.glass));
    op(m.handle, c.fade);
    op(m.tap, c.fade);
    op(m.rubber, c.fade);

    if (labels) {
      // project each part's anchor to screen space and move its DOM label there
      const lo = range(c.explode, 0.55, 0.92);
      const { width, height } = clock.size;
      for (let i = 0; i < PART_LABELS.length; i++) {
        const el = labels[i];
        const a = anchors.current[i];
        if (!el || !a) continue;
        el.style.opacity = String(lo);
        if (lo <= 0) continue;
        tmp.setFromMatrixPosition(a.matrixWorld).project(clock.camera);
        el.style.transform = `translate(-50%,-50%) translate(${((tmp.x + 1) / 2) * width}px,${((1 - tmp.y) / 2) * height}px)`;
      }
    }
  });

  const label = (i: number) => (labels ? <object3D ref={(o) => void (anchors.current[i] = o)} /> : null);

  const onDoor = onDoorClick
    ? {
        onClick: (ev: ThreeEvent<MouseEvent>) => {
          ev.stopPropagation();
          onDoorClick(n);
        },
        onPointerOver: (ev: ThreeEvent<PointerEvent>) => {
          ev.stopPropagation();
          state.hover = true;
          document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          state.hover = false;
          document.body.style.cursor = "";
        },
      }
    : {};

  return (
    <group ref={root} position={position}>
      <group ref={top}>
        <mesh geometry={g.topBottom} material={m.body} castShadow receiveShadow />
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sz], i) => (
          <mesh key={i} geometry={g.pin} material={m.handle} position={[sx * (W / 2 - 0.07), T / 2 + 0.012, sz * (D / 2 - 0.07)]} />
        ))}
        <group position={[0, 0.1, 0]}>{label(0)}</group>
      </group>
      <mesh ref={bottom} geometry={g.topBottom} material={m.body} receiveShadow>
        <group position={[0, -0.08, 0.2]}>{label(1)}</group>
      </mesh>
      <mesh ref={left} geometry={g.side} material={m.body} position={[0, H / 2, 0]} castShadow>
        <group position={[-0.05, -0.18, 0]}>{label(2)}</group>
      </mesh>
      <mesh ref={right} geometry={g.side} material={m.body} position={[0, H / 2, 0]} castShadow />
      <mesh ref={back} geometry={g.back} material={m.body} position={[0, H / 2, 0]}>
        <group position={[0, 0.22, -0.05]}>{label(3)}</group>
      </mesh>
      <mesh ref={mat} geometry={g.mat} material={m.rubber} position={[0, 0, T / 2]}>
        <group position={[-0.3, 0, -0.1]}>{label(4)}</group>
      </mesh>

      <group ref={doorPivot} position={[-DS / 2, H / 2, D / 2 - DT / 2]}>
        <group position={[DS / 2, 0, 0]}>
          <mesh geometry={g.door} material={m.doorMats} castShadow {...onDoor} />
          <mesh geometry={g.handle} material={m.handle} position={[DS / 2 - 0.06, -0.06, DT / 2 + 0.012]} />
          <mesh geometry={g.tap} material={m.tap} position={[DS / 2 - 0.055, 0.08, DT / 2 + 0.003]} />
          <group position={[-0.12, -0.4, 0.06]}>{label(5)}</group>
          <group position={[DS / 2 - 0.055, 0.22, 0.05]}>{label(6)}</group>
        </group>
      </group>

      {withHelmet && (
        <group ref={helmet} visible={false}>
          <mesh geometry={g.shell} material={m.shell} position={[0, 0.15 * 0.31, 0]} castShadow />
          <mesh geometry={g.visor} material={m.visor} position={[0, 0.15 * 0.31, 0]} />
          <mesh
            geometry={g.rim}
            material={m.visor}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0.15 * 0.31 + 0.15 * Math.cos(Math.PI * 0.6), 0]}
          />
        </group>
      )}
    </group>
  );
}
