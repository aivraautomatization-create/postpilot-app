"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { clampMap, easeInOutCubic } from "./utils";
import { COVER_OPEN_RANGE, PAGES_START } from "./timing";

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
  [PAGES_START, 0.6],
  [PAGES_START + 0.05, 0.66],
  [PAGES_START + 0.1, 0.72],
  [PAGES_START + 0.15, 0.78],
  [PAGES_START + 0.2, 0.84],
];

export function BookModel({ progress }: { progress: MotionValue<number> }) {
  const coverPivot = useRef<THREE.Group>(null);
  const leafPivots = useRef<Array<THREE.Group | null>>([]);
  const spineGlowMat = useRef<THREE.MeshStandardMaterial>(null);
  const coverMat = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((state) => {
    const p = progress.get();
    const idlePulse = p < 0.015 ? (Math.sin(state.clock.elapsedTime * 1.1) + 1) * 0.5 : 0;

    const coverEase = easeInOutCubic(clampMap(p, COVER_OPEN_RANGE[0], COVER_OPEN_RANGE[1], 0, 1));
    if (coverPivot.current) coverPivot.current.rotation.y = coverEase * COVER_MAX_ANGLE;

    leafPivots.current.forEach((pivot, i) => {
      if (!pivot) return;
      const [start, end] = LEAF_WINDOWS[i];
      const leafEase = easeInOutCubic(clampMap(p, start, end, 0, 1));
      pivot.rotation.y = leafEase * LEAF_MAX_ANGLE;
    });

    const openAmount = clampMap(p, 0.08, 0.6, 0, 1);
    if (spineGlowMat.current) {
      spineGlowMat.current.emissiveIntensity = 1.2 + idlePulse * 0.5 + openAmount * 4.4;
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
        <meshPhysicalMaterial color="#171f33" roughness={0.48} metalness={0.15} clearcoat={0.35} />
      </mesh>

      {/* page block — static. Kept dark (not parchment) so the HTML headline
          overlay stays legible once the cover swings clear of it. */}
      <mesh>
        <boxGeometry args={[HALF_WIDTH * 2 - 0.05, HEIGHT - 0.05, PAGE_BLOCK_THICKNESS]} />
        <meshStandardMaterial color="#242f47" roughness={0.85} />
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
            <meshStandardMaterial color="#2e3a56" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* spine seam — the light source that floods out as the book opens */}
      <mesh position={[-HALF_WIDTH + 0.015, 0, 0]}>
        <boxGeometry args={[0.07, HEIGHT + 0.06, 0.22]} />
        <meshStandardMaterial
          ref={spineGlowMat}
          color="#020617"
          emissive="#3b82f6"
          emissiveIntensity={1.2}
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
            color="#141b2c"
            roughness={0.28}
            metalness={0.25}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {/* recessed panel — noticeably lighter than the cover so the
            silhouette reads clearly even before the key light hits it */}
        <mesh position={[HALF_WIDTH, 0.28, COVER_THICKNESS / 2 + 0.0005]}>
          <planeGeometry args={[HALF_WIDTH * 1.3, HEIGHT * 0.42]} />
          <meshStandardMaterial color="#3c4f78" roughness={0.5} />
        </mesh>
        {/* short foil title rule — abstract mark, headline itself lives in the HTML overlay */}
        <mesh position={[HALF_WIDTH, -HEIGHT * 0.22, COVER_THICKNESS / 2 + 0.001]}>
          <planeGeometry args={[HALF_WIDTH * 0.55, 0.022]} />
          <meshStandardMaterial
            color="#93c5fd"
            emissive="#3b82f6"
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
