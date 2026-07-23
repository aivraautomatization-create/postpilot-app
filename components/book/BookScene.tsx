"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { BookModel } from "./BookModel";
import { clampMap, easeInOutCubic } from "./utils";

export function BookScene({ progress }: { progress: MotionValue<number> }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const eased = easeInOutCubic(clampMap(progress.get(), 0, 1, 0, 1));
    const targetX = THREE.MathUtils.lerp(0, -0.35, eased);
    const targetY = THREE.MathUtils.lerp(1.05, 1.7, eased);
    const targetZ = THREE.MathUtils.lerp(7.4, 5.3, eased);

    // react-three-fiber's documented pattern: mutate the three.js camera imperatively
    // inside useFrame rather than via React state, so the dolly stays 60fps-smooth.
    // three.js Camera is an imperative object by design — this is the standard
    // r3f animation technique, not a React-state mutation.
    /* eslint-disable react-hooks/immutability */
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 4, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 4, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4, delta);
    camera.lookAt(0, 0.15, 0);
    /* eslint-enable react-hooks/immutability */
  });

  return (
    <>
      <color attach="background" args={["#020617"]} />
      <fog attach="fog" args={["#020617", 6.5, 13]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1.1} color="#c7d8ff" />
      <directionalLight position={[-3, 2, 3]} intensity={0.35} color="#334155" />
      <pointLight position={[-1.6, 0.4, 2.4]} intensity={2.2} color="#22d3ee" distance={9} />
      <pointLight position={[2.2, 1.4, 2]} intensity={0.5} color="#e2e8f0" distance={9} />
      <BookModel progress={progress} />
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.18}
          luminanceSmoothing={0.4}
          intensity={1.4}
          radius={0.82}
        />
        <Vignette eskil={false} offset={0.25} darkness={0.9} />
      </EffectComposer>
    </>
  );
}
