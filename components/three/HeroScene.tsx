"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PresentationControls } from "@react-three/drei";
import { easing } from "maath";
import { newBoxState, STACK } from "@/lib/locker";
import { Stack } from "./Stack";
import { FloorGrid, Studio } from "./Studio";
import { prefersReducedMotion, useInView } from "./useInView";

function Rig({ children }: { children: React.ReactNode }) {
  const { size } = useThree();
  const wide = size.width >= 900;
  // on narrow screens, back the camera off until the whole stack fits across
  const aspect = size.width / size.height;
  const halfH = Math.atan(Math.tan((15 * Math.PI) / 180) * aspect);
  const dist = wide ? 12.5 : Math.max(11, 2.55 / Math.tan(halfH));
  useFrame((state, dt) => {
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

export default function HeroScene() {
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
        <Rig>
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
