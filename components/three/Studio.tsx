"use client";

import { ContactShadows, Environment, Grid, Lightformer } from "@react-three/drei";

/** Lights and reflections, built locally so nothing loads from a CDN. */
export function Studio({ shadowY = 0, shadowScale = 12 }: { shadowY?: number; shadowScale?: number }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <directionalLight position={[-6, 4, -2]} intensity={0.4} color="#c9d6ff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 4]} scale={[12, 4, 1]} rotation-x={-Math.PI / 3} />
        <Lightformer form="rect" intensity={1.2} position={[-7, 2, 2]} scale={[4, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.4} position={[7, 2, 3]} scale={[4, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="rect" intensity={0.6} color="#ffb38f" position={[0, -2, 6]} scale={[10, 2, 1]} />
        <mesh scale={50}>
          <sphereGeometry />
          <meshBasicMaterial color="#e8edef" side={1} />
        </mesh>
      </Environment>
      <ContactShadows position={[0, shadowY + 0.001, 0]} scale={shadowScale} blur={2.4} opacity={0.5} far={4} resolution={1024} color="#12283e" />
    </>
  );
}

/** Blueprint-style floor grid that fades into the distance. */
export function FloorGrid({ fade = 26 }: { fade?: number }) {
  return (
    <Grid
      position={[0, 0.002, 0]}
      args={[40, 40]}
      cellSize={0.5}
      cellThickness={1}
      cellColor="#b5bfc8"
      sectionSize={2.5}
      sectionThickness={1.4}
      sectionColor="#8794a0"
      fadeDistance={fade}
      fadeStrength={1.6}
      infiniteGrid
    />
  );
}
