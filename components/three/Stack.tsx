"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { BOX, COLORS, STACK, type BoxState, type LabelEls, boxPosition, easeOutCubic, range } from "@/lib/locker";
import { LockerBox } from "./LockerBox";
import { platformTexture } from "./textures";

type Props = {
  states: BoxState[];
  /** Box that carries the helmet and part labels. */
  focus?: number;
  labels?: LabelEls;
  /** Boxes drop in one by one, bottom row first. */
  intro?: boolean;
  onDoorClick?: (n: number) => void;
  /** 0..1, platform fades with the rest of the stack */
  platformFade?: { current: number };
};

export function Stack({ states, focus, labels, intro = false, onDoorClick, platformFade }: Props) {
  const slots = useRef<(THREE.Group | null)[]>([]);
  const start = useRef<number | null>(null);
  const platform = useRef<THREE.Mesh>(null);
  const platformMats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: COLORS.navy, roughness: 0.7 });
    const front = new THREE.MeshStandardMaterial({ map: platformTexture(), roughness: 0.7 });
    return { side, list: [side, side, side, side, front, side] };
  }, []);

  useFrame((clock) => {
    if (platformFade) {
      const v = platformFade.current;
      for (const mat of [platformMats.side, platformMats.list[4]]) {
        mat.transparent = v < 0.995;
        mat.opacity = v;
      }
      if (platform.current) platform.current.visible = v > 0.02;
    }
    if (!intro) return;
    if (start.current === null) start.current = clock.clock.elapsedTime;
    const t = clock.clock.elapsedTime - start.current;
    for (let i = 0; i < 24; i++) {
      const g = slots.current[i];
      if (!g) continue;
      const n = i + 1;
      const c = (n - 1) % STACK.cols;
      const r = Math.floor((n - 1) / STACK.cols);
      const order = (STACK.rows - 1 - r) * STACK.cols + c; // bottom row first, left to right
      const k = easeOutCubic(range(t, 0.25 + order * 0.055, 0.25 + order * 0.055 + 0.7));
      g.position.y = boxPosition(n)[1] + (1 - k) * 2.6;
      g.scale.setScalar(0.001 + k * 0.999);
    }
  });

  return (
    <group>
      <mesh
        ref={platform}
        material={platformMats.list}
        position={[0, STACK.platformH / 2, (STACK.platformD - BOX.d) / 2]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[STACK.platformW, STACK.platformH, STACK.platformD]} />
      </mesh>
      {states.map((s, i) => {
        const n = i + 1;
        return (
          <group
            key={n}
            ref={(el) => {
              slots.current[i] = el;
            }}
            position={boxPosition(n)}
            scale={intro ? 0.001 : 1}
          >
            <LockerBox
              n={n}
              state={s}
              withHelmet={focus === n}
              labels={focus === n ? labels : undefined}
              onDoorClick={onDoorClick}
            />
          </group>
        );
      })}
    </group>
  );
}
