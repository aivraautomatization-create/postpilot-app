"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { clampMap, easeInOutCubic } from "./utils";

const HALF_WIDTH = 1.3;
const HEIGHT = 3.15;
const COVER_THICKNESS = 0.09;
const PAGE_BLOCK_THICKNESS = 0.44;
const LEAF_THICKNESS = 0.018;

const COVER_MAX_ANGLE = -2.64; // ~ -151deg — swings open past perpendicular
const LEAF_MAX_ANGLE = -2.3; // ~ -132deg

// Staggered so each leaf starts fanning slightly after the one before it,
// producing a riffling cascade rather than a single flat page turn.
const LEAF_WINDOWS: Array<[number, number]> = [
  [0.28, 0.6],
  [0.33, 0.66],
  [0.38, 0.72],
  [0.43, 0.78],
  [0.48, 0.84],
];

export function BookModel({ progress }: { progress: MotionValue<number> }) {
  const coverPivot = useRef<THREE.Group>(null);
  const leafPivots = useRef<Array<THREE.Group | null>>([]);
  const spineGlowMat = useRef<THREE.MeshStandardMaterial>(null);
  const coverMat = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((state) => {
    const p = progress.get();
    const idlePulse = p < 0.015 ? (Math.sin(state.clock.elapsedTime * 1.1) + 1) * 0.5 : 0;

    const coverEase = easeInOutCubic(clampMap(p, 0.08, 0.55, 0, 1));
    if (coverPivot.current) coverPivot.current.rotation.y = coverEase * COVER_MAX_ANGLE;

    leafPivots.current.forEach((pivot, i) => {
      if (!pivot) return;
      const [start, end] = LEAF_WINDOWS[i];
      const leafEase = easeInOutCubic(clampMap(p, start, end, 0, 1));
      pivot.rotation.y = leafEase * LEAF_MAX_ANGLE;
    });

    const openAmount = clampMap(p, 0.08, 0.6, 0, 1);
    if (spineGlowMat.current) {
      spineGlowMat.current.emissiveIntensity = 1.1 + idlePulse * 0.5 + openAmount * 4.2;
    }
    if (coverMat.current) {
      coverMat.current.clearcoat = 0.6 + Math.min(p, 1) * 0.2;
    }
  });

  return (
    <group position={[0, 0.15, 0]}>
      {/* back cover — static base the book rests on */}
      <mesh position={[0, 0, -PAGE_BLOCK_THICKNESS / 2 - COVER_THICKNESS / 2 - 0.01]}>
        <boxGeometry args={[HALF_WIDTH * 2, HEIGHT, COVER_THICKNESS]} />
        <meshPhysicalMaterial color="#131a26" roughness={0.5} metalness={0.15} clearcoat={0.35} />
      </mesh>

      {/* page block — static. Kept dark (not parchment) so the HTML headline
          overlay stays legible once the cover swings clear of it. */}
      <mesh>
        <boxGeometry args={[HALF_WIDTH * 2 - 0.05, HEIGHT - 0.05, PAGE_BLOCK_THICKNESS]} />
        <meshStandardMaterial color="#1c2534" roughness={0.85} />
      </mesh>

      {/* fanning leaves, hinged at the spine like the cover */}
      {LEAF_WINDOWS.map((_, i) => (
        <group
          key={i}
          position={[-HALF_WIDTH, 0, PAGE_BLOCK_THICKNESS / 2 - i * (LEAF_THICKNESS * 1.6) - 0.02]}
          ref={(el) => {
            leafPivots.current[i] = el;
          }}
        >
          <mesh position={[HALF_WIDTH - 0.04, 0, 0]}>
            <boxGeometry
              args={[(HALF_WIDTH - 0.04) * 2, HEIGHT - 0.1 - i * 0.02, LEAF_THICKNESS]}
            />
            <meshStandardMaterial color="#26313f" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* spine seam — the light source that floods out as the book opens */}
      <mesh position={[-HALF_WIDTH + 0.015, 0, 0]}>
        <boxGeometry args={[0.07, HEIGHT + 0.06, 0.22]} />
        <meshStandardMaterial
          ref={spineGlowMat}
          color="#020617"
          emissive="#22d3ee"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* front cover — hinged at the spine, swings open on scroll */}
      <group
        position={[-HALF_WIDTH, 0, PAGE_BLOCK_THICKNESS / 2 + COVER_THICKNESS / 2 + 0.02]}
        ref={coverPivot}
      >
        <mesh position={[HALF_WIDTH, 0, 0]}>
          <boxGeometry args={[HALF_WIDTH * 2, HEIGHT, COVER_THICKNESS]} />
          <meshPhysicalMaterial
            ref={coverMat}
            color="#161e2b"
            roughness={0.3}
            metalness={0.25}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {/* recessed panel — gives the flat cover a hint of dimension under the key light */}
        <mesh position={[HALF_WIDTH, 0.28, COVER_THICKNESS / 2 + 0.0005]}>
          <planeGeometry args={[HALF_WIDTH * 1.3, HEIGHT * 0.42]} />
          <meshStandardMaterial color="#1c2534" roughness={0.55} />
        </mesh>
        {/* short foil title rule — abstract mark, headline itself lives in the HTML overlay */}
        <mesh position={[HALF_WIDTH, -HEIGHT * 0.22, COVER_THICKNESS / 2 + 0.001]}>
          <planeGeometry args={[HALF_WIDTH * 0.55, 0.022]} />
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
