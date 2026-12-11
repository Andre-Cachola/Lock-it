"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PresentationControls } from "@react-three/drei";
import { easing } from "maath";
import { newBoxState, STACK } from "@/lib/locker";
import { Stack } from "./Stack";
import { FloorGrid, Studio } from "./Studio";
import { prefersReducedMotion, useInView } from "./useInView";

/** Free strip of the canvas (px from its top) that the stack should fit into on narrow screens. */
export type Band = () => [number, number] | null;

const STACK_TOP = new THREE.Vector3(0, 2.95, 0);
const STACK_FOOT = new THREE.Vector3(0, 0, 0);
const v = new THREE.Vector3();

function Rig({ children, band }: { children: React.ReactNode; band?: Band }) {
  const { size } = useThree();
  const wide = size.width >= 900;
  // narrow screens: how far to slide the view, and how much further to back off, so the stack sits clear of the copy
  const shift = useRef(0);
  const back = useRef(1);
  // on narrow screens, back the camera off until the whole stack fits across
  const aspect = size.width / size.height;
  const halfH = Math.atan(Math.tan((15 * Math.PI) / 180) * aspect);
  const fitDist = wide ? 12.5 : Math.max(11, 2.55 / Math.tan(halfH));
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const strip = wide ? null : band?.();
    if (strip) {
      const { width: w, height: h } = state.size;
      const toPx = (p: THREE.Vector3) => (1 - v.copy(p).project(cam).y) * 0.5 * h;
      const top = toPx(STACK_TOP);
      const foot = toPx(STACK_FOOT);
      const room = Math.max(strip[1] - strip[0], 80);
      // too tall for the strip: step back a little; then centre it in the strip
      const wantBack = THREE.MathUtils.clamp((back.current * (foot - top)) / (room * 0.9), 1, 1.8);
      back.current = THREE.MathUtils.damp(back.current, wantBack, 4, dt);
      const err = (top + foot) / 2 - (strip[0] + strip[1]) / 2;
      shift.current = THREE.MathUtils.damp(shift.current, shift.current + err, 6, dt);
      cam.setViewOffset(w, h, 0, Math.round(shift.current), w, h);
    } else if (cam.view?.enabled) {
      shift.current = 0;
      back.current = 1;
      cam.clearViewOffset();
    }
    const dist = fitDist * back.current;
    // the camera leans toward the pointer
    const px = state.pointer.x * (wide ? 0.9 : 0.3);
    const py = state.pointer.y * (wide ? 0.5 : 0.2);
    if (wide) easing.damp3(state.camera.position, [3.6 + px, 2.6 + py, dist], 0.6, dt);
    else easing.damp3(state.camera.position, [dist * 0.32 + px, 2.6 + py, dist * 0.94], 0.6, dt);
    state.camera.lookAt(wide ? -2.9 : 0.15, wide ? 1.25 : 2.6, 0);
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
        camera={{ position: [3.6, 2.6, 12.5], fov: 30 }}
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
