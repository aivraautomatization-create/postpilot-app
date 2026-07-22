"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * The Observatory — a live constellation of knowledge nodes. A field of amber
 * points on a sphere, wired into faint edges, drifting and parallaxing to the
 * cursor. Vanilla three.js (no R3F) for a small, reliable bundle. Renders on a
 * transparent canvas so the page's dark mesh shows through.
 */
export function Hero3D({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.z = 6.6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Sample the live theme so the constellation always matches the palette.
    const css = getComputedStyle(document.documentElement);
    const readColor = (v: string, fallback: string) =>
      new THREE.Color((css.getPropertyValue(v).trim() || fallback));
    const cLight = readColor("--chart-3", "#7ca3f5"); // hub nodes (brightest)
    const cMid = readColor("--chart-2", "#4169e1"); // regular nodes
    const cDeep = readColor("--primary", "#194391"); // deep nodes + edges

    // ── Nodes: fibonacci sphere so they spread evenly ──────────────────
    const COUNT = 150;
    const R = 2.7;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const pts: THREE.Vector3[] = [];
    const phi = Math.PI * (Math.sqrt(5) - 1);
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const jitter = 0.86 + Math.random() * 0.22;
      const v = new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad).multiplyScalar(R * jitter);
      pts.push(v);
      positions.set([v.x, v.y, v.z], i * 3);
      const hub = Math.random() < 0.14;
      const c = hub ? cLight : Math.random() < 0.5 ? cMid : cDeep;
      colors.set([c.r, c.g, c.b], i * 3);
      sizes[i] = hub ? 34 + Math.random() * 16 : 11 + Math.random() * 12;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    // Soft round glow sprite (canvas radial gradient)
    const sprite = (() => {
      const s = 64;
      const c = document.createElement("canvas");
      c.width = c.height = s;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      // Neutral luminance mask — the per-point vertex color supplies the hue.
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.4, "rgba(255,255,255,0.5)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();

    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: sprite }, uScale: { value: 1 } },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float size; varying vec3 vColor;
        void main(){ vColor = color;
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = size * (300.0 / -mv.z);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
        uniform sampler2D uMap; varying vec3 vColor;
        void main(){ vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(vColor, 1.0) * tex; }`,
    });
    const points = new THREE.Points(geo, mat);
    group.add(points);

    // ── Edges: connect near neighbors into a sparse graph ──────────────
    const segs: number[] = [];
    for (let i = 0; i < COUNT; i++) {
      const d: { j: number; dist: number }[] = [];
      for (let j = 0; j < COUNT; j++) if (i !== j) d.push({ j, dist: pts[i].distanceTo(pts[j]) });
      d.sort((a, b) => a.dist - b.dist);
      const links = 1 + (Math.random() < 0.5 ? 1 : 0);
      for (let k = 0; k < links; k++) {
        const j = d[k].j;
        if (j > i) segs.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(segs), 3));
    const lineMat = new THREE.LineBasicMaterial({ color: cMid, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
    group.add(new THREE.LineSegments(lineGeo, lineMat));

    // Faint inner core glow
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: cMid, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    core.scale.setScalar(3.2);
    scene.add(core);

    // ── Interaction + resize ───────────────────────────────────────────
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e: MouseEvent) => {
      const r = mount.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let raf = 0;
    let spin = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      cur.x += (target.x - cur.x) * 0.04;
      cur.y += (target.y - cur.y) * 0.04;
      if (!reduced) spin += 0.0016;
      group.rotation.y = spin + cur.x * 0.4; // auto-spin + cursor yaw
      group.rotation.x = cur.y * 0.35;
      group.position.x = cur.x * 0.25;
      group.position.y = -cur.y * 0.25;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      ro.disconnect();
      geo.dispose();
      lineGeo.dispose();
      mat.dispose();
      lineMat.dispose();
      sprite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden />;
}
