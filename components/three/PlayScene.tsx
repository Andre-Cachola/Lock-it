"use client";

import { useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitImpl } from "three-stdlib";
import type { BoxState, LabelEls } from "@/lib/locker";
import { LockerBox } from "./LockerBox";
import { Stack } from "./Stack";
import { FloorGrid, Studio } from "./Studio";
import { useInView } from "./useInView";

export type PlayMode = "box" | "stack";

const VIEWS: Record<PlayMode, { pos: [number, number, number]; tgt: [number, number, number] }> = {
  box: { pos: [1.35, 1, 1.8], tgt: [0, 0.23, 0] },
  stack: { pos: [2.8, 1.5, 4.7], tgt: [0, 0.95, 0] },
};

function Controls({ mode, resetKey }: { mode: PlayMode; resetKey: number }) {
  const ref = useRef<OrbitImpl>(null);
  const { camera, size } = useThree();
  useEffect(() => {
    const v = VIEWS[mode];
    const far = size.width < size.height ? (mode === "box" ? 1.2 : 1.45) : 1;
    camera.position.set(v.pos[0] * far, v.pos[1] * far, v.pos[2] * far);
    ref.current?.target.set(...v.tgt);
    ref.current?.update();
  }, [mode, resetKey, camera, size.width, size.height]);
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.05}
    />
  );
}

type Props = {
  mode: PlayMode;
  resetKey: number;
  box: BoxState;
  stack: BoxState[];
  labels: LabelEls;
  onBoxDoor: () => void;
  onStackDoor: (n: number) => void;
};

export default function PlayScene({ mode, resetKey, box, stack, labels, onBoxDoor, onStackDoor }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: VIEWS[mode].pos, fov: 34 }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => (document.body.style.cursor = "")}
      >
        <Studio shadowScale={mode === "box" ? 4 : 12} />
        <FloorGrid fade={mode === "box" ? 9 : 24} />
        {mode === "box" ? (
          <LockerBox n={1} state={box} withHelmet labels={labels} onDoorClick={onBoxDoor} />
        ) : (
          <Stack states={stack} onDoorClick={onStackDoor} />
        )}
        <Controls mode={mode} resetKey={resetKey} />
      </Canvas>
    </div>
  );
}
