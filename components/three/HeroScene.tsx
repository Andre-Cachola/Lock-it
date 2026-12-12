"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PresentationControls } from "@react-three/drei";
import { easing } from "maath";
import { BOX, newBoxState, STACK } from "@/lib/locker";
import { Stack } from "./Stack";
import { FloorGrid, Studio } from "./Studio";
import { prefersReducedMotion, useInView } from "./useInView";

/** Free strip of the canvas (px from its top) that the stack should fit into on narrow screens. */
export type Band = () => [number, number] | null;

const STACK_TOP = new THREE.Vector3(0, STACK.platformH + STACK.rows * BOX.h, 0);
const STACK_FOOT = new THREE.Vector3(0, 0, 0);
const v = new THREE.Vector3();
const probe = new THREE.PerspectiveCamera();

/** Where the narrow-screen camera rests, before any pointer lean. */
function restPos(dist: number): [number, number, number] {
  return [dist * 0.32, 1.5, dist * 0.94];
}
const NARROW_LOOK = new THREE.Vector3(0.15, 1.5, 0);

/** Screen rows (px) of the stack's top and foot, seen from the resting camera. */
function stackRows(cam: THREE.PerspectiveCamera, dist: number, h: number) {
  probe.fov = cam.fov;
  probe.aspect = cam.aspect;
  probe.near = cam.near;
  probe.far = cam.far;
  probe.updateProjectionMatrix();
  probe.position.set(...restPos(dist));
  probe.lookAt(NARROW_LOOK);
  probe.updateMatrixWorld();
  const row = (p: THREE.Vector3) => (1 - v.copy(p).project(probe).y) * 0.5 * h;
  return [row(STACK_TOP), row(STACK_FOOT)];
}

function Rig({ children, band }: { children: React.ReactNode; band?: Band }) {
  const { size } = useThree();
  const wide = size.width >= 900;
  // narrow screens: how far to slide the view, and how much further to back off, so the stack sits clear of the copy
  const shift = useRef(0);
  const back = useRef(1);
  // on narrow screens, back the camera off until the whole stack fits across
  const aspect = size.width / size.height;
  const halfH = Math.atan(Math.tan((15 * Math.PI) / 180) * aspect);
  const fitDist = wide ? 8 : Math.max(7, 1.5 / Math.tan(halfH));
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const strip = wide ? null : band?.();
    if (strip) {
      // worked out from the resting camera, not the moving one, so nothing feeds back on itself
      const { width: w, height: h } = state.size;
      const room = Math.max(strip[1] - strip[0], 80);
      const [t1, f1] = stackRows(cam, fitDist, h);
      const wantBack = THREE.MathUtils.clamp((f1 - t1) / (room * 0.9), 1, 1.8);
      const [t2, f2] = stackRows(cam, fitDist * wantBack, h);
      const wantShift = (t2 + f2) / 2 - (strip[0] + strip[1]) / 2;
      back.current = THREE.MathUtils.damp(back.current, wantBack, 4, dt);
      shift.current = THREE.MathUtils.damp(shift.current, wantShift, 4, dt);
      if (!cam.view || Math.abs(cam.view.offsetY - shift.current) > 0.25 || cam.view.fullHeight !== h || cam.view.fullWidth !== w)
        cam.setViewOffset(w, h, 0, shift.current, w, h);
    } else if (cam.view?.enabled) {
      shift.current = 0;
      back.current = 1;
      cam.clearViewOffset();
    }
    const dist = fitDist * back.current;
    // the camera leans toward the pointer
    const px = state.pointer.x * (wide ? 0.9 : 0.3);
    const py = state.pointer.y * (wide ? 0.5 : 0.2);
    if (wide) easing.damp3(state.camera.position, [2.2 + px, 1.5 + py, dist], 0.6, dt);
    else {
      const [x, y, z] = restPos(dist);
      easing.damp3(state.camera.position, [x + px, y + py, z], 0.6, dt);
    }
    if (wide) state.camera.lookAt(-1.65, 0.72, 0);
    else state.camera.lookAt(NARROW_LOOK);
  });
  return (
    <group>
      <FloorGrid fade={wide ? 26 : 24} />
      {children}
    </group>
  );
}

function Lockers() {
  const reduce = useMemo(() => prefersReducedMotion(), []);
  const states = useMemo(() => Array.from({ length: 24 }, () => newBoxState()), []);

  // once the stack has landed, a wave of doors swings open and shut
  useEffect(() => {
    if (reduce) return;
    const timers: number[] = [];
    for (let i = 0; i < 24; i++) {
      const c = i % STACK.cols;
      const r = Math.floor(i / STACK.cols);
      const at = 2600 + (c + r) * 90;
      timers.push(window.setTimeout(() => (states[i].open = 0.32), at));
      timers.push(window.setTimeout(() => (states[i].open = 0), at + 650));
    }
    return () => timers.forEach(clearTimeout);
  }, [reduce, states]);

  const toggle = (n: number) => {
    const s = states[n - 1];
    s.open = s.open > 0.5 ? 0 : 1;
    s.tap = s.open ? 2 : 0;
  };

  return <Stack states={states} intro={!reduce} onDoorClick={toggle} />;
}

export default function HeroScene({ band }: { band?: Band }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [2.2, 1.5, 8], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => (document.body.style.cursor = "")}
      >
        <Studio shadowScale={14} />
        <Rig band={band}>
          <PresentationControls
            global={false}
            cursor={false}
            snap
            speed={1.4}
            polar={[-0.08, 0.18]}
            azimuth={[-0.7, 0.55]}
          >
            <Lockers />
          </PresentationControls>
        </Rig>
      </Canvas>
    </div>
  );
}
