"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { easing } from "maath";
import { newBoxState, range, smooth, type LabelEls } from "@/lib/locker";
import { Stack } from "./Stack";
import { FloorGrid, Studio } from "./Studio";
import { useInView } from "./useInView";

export const FOCUS = 9;

type Key = { p: number; pos: [number, number, number]; tgt: [number, number, number] };

// camera path through the scroll story
const KEYS: Key[] = [
  { p: 0.0, pos: [7.6, 3.7, 11.2], tgt: [0, 1.45, 0] },
  { p: 0.08, pos: [6.6, 3.3, 9.6], tgt: [0, 1.5, 0] },
  { p: 0.2, pos: [0.9, 2.2, 3.7], tgt: [-0.25, 1.9, 0.3] },
  { p: 0.33, pos: [1.5, 2.3, 4.0], tgt: [-0.35, 1.85, 0.3] },
  { p: 0.47, pos: [2.0, 2.5, 4.4], tgt: [-0.35, 1.85, 0.4] },
  { p: 0.6, pos: [3.0, 3.1, 5.2], tgt: [-0.35, 1.9, 1.1] },
  { p: 0.74, pos: [2.6, 3.5, 5.0], tgt: [-0.35, 1.95, 1.1] },
  { p: 0.84, pos: [0.6, 3.0, 5.6], tgt: [-0.35, 1.9, 1.1] },
  { p: 0.94, pos: [5.6, 3.2, 8.6], tgt: [0, 1.5, 0.2] },
  { p: 1.0, pos: [7.2, 3.4, 10.6], tgt: [0, 1.45, 0] },
];

const vPos = new THREE.Vector3();
const vTgt = new THREE.Vector3();
const a = new THREE.Vector3();
const b = new THREE.Vector3();

function sample(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const k0 = KEYS[i];
  const k1 = KEYS[i + 1];
  const t = smooth(range(p, k0.p, k1.p));
  vPos.copy(a.set(...k0.pos)).lerp(b.set(...k1.pos), t);
  vTgt.copy(a.set(...k0.tgt)).lerp(b.set(...k1.tgt), t);
}

function Director({ progress, labels }: { progress: { current: number }; labels: LabelEls }) {
  const states = useMemo(() => Array.from({ length: 24 }, () => newBoxState()), []);
  const look = useRef(new THREE.Vector3(0, 1.45, 0));
  const platformFade = useRef(1);
  const viewKey = useRef("");

  useFrame((state, dt) => {
    const p = progress.current;
    sample(p);

    // narrow screens: step back from the subject
    const aspect = state.size.width / state.size.height;
    if (aspect < 1) {
      vPos.sub(vTgt).multiplyScalar(1 + (1 - aspect) * 1.5).add(vTgt);
      vPos.x -= 0.2;
      vTgt.x -= 0.2;
    }
    // wide screens: push the subject right, captions live on the left
    const cam = state.camera as THREE.PerspectiveCamera;
    const off = aspect > 1.15 ? -7 : 0;
    if (cam.filmOffset !== off) {
      cam.filmOffset = off;
      cam.updateProjectionMatrix();
    }
    // portrait screens: lift the subject above the caption card at the bottom
    const { width: w, height: h } = state.size;
    const lift = aspect < 1 ? Math.round(h * 0.15) : 0;
    const view = `${w}x${h}x${lift}`;
    if (viewKey.current !== view) {
      viewKey.current = view;
      if (lift) cam.setViewOffset(w, h, 0, lift, w, h);
      else cam.clearViewOffset();
    }

    easing.damp3(state.camera.position, vPos, 0.35, dt);
    easing.damp3(look.current, vTgt, 0.35, dt);
    state.camera.lookAt(look.current);

    const f = states[FOCUS - 1];
    f.tap = p < 0.15 ? 0 : p < 0.24 ? 1 : p < 0.47 ? 2 : 0;
    f.open = p > 0.27 && p < 0.45 ? 1 : 0;
    f.helmet = range(p, 0.32, 0.41);
    f.pull = range(p, 0.5, 0.6) * (1 - range(p, 0.88, 0.97));
    f.explode = range(p, 0.6, 0.7) * (1 - range(p, 0.82, 0.9));

    const others = 1 - range(p, 0.5, 0.58) + range(p, 0.87, 0.95);
    platformFade.current = others;
    for (let i = 0; i < 24; i++) if (i !== FOCUS - 1) states[i].fade = others;
  });

  return <Stack states={states} focus={FOCUS} labels={labels} platformFade={platformFade} />;
}

export default function StoryScene({ progress, labels }: { progress: { current: number }; labels: LabelEls }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, "0px");
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: KEYS[0].pos, fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Studio shadowScale={16} />
        <FloorGrid fade={34} />
        <Director progress={progress} labels={labels} />
      </Canvas>
    </div>
  );
}
