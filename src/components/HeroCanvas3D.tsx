import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface HeroCanvas3DProps {
  className?: string;
}

function getReducedMotionQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)');
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (!('WebGLRenderingContext' in window || 'WebGL2RenderingContext' in window)) {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function buildOrbitalParticles(
  count: number,
  radiusMin: number,
  radiusSpan: number,
  color: number,
  size: number,
  opacity: number,
  phaseOffset: number,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2 + phaseOffset;
    const radialFactor = ((i * 37) % 100) / 100;
    const radius = radiusMin + radialFactor * radiusSpan;
    const elevation = Math.sin(t * 3 + phaseOffset) * 0.42;
    positions[i * 3] = Math.cos(t) * radius;
    positions[i * 3 + 1] = elevation;
    positions[i * 3 + 2] = Math.sin(t) * radius * 0.65;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity,
    sizeAttenuation: true,
  });

  return new THREE.Points(geometry, material);
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const renderable = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (renderable.geometry) {
      renderable.geometry.dispose();
    }
    if (Array.isArray(renderable.material)) {
      for (const mat of renderable.material) {
        mat.dispose();
      }
    } else if (renderable.material) {
      renderable.material.dispose();
    }
  });
}

export function HeroCanvas3D({ className = '' }: HeroCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderMode, setRenderMode] = useState<'fallback' | 'webgl'>('fallback');
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    () => getReducedMotionQuery()?.matches ?? false,
  );

  useEffect(() => {
    const container = containerRef.current;
    const motionQuery = getReducedMotionQuery();
    let isReduced = motionQuery?.matches ?? false;
    setReducedMotion(isReduced);

    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      isReduced = event.matches;
      setReducedMotion(isReduced);
      if (isReduced && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        if (renderer && scene && camera) {
          renderer.render(scene, camera);
        }
      }
    };

    if (motionQuery && typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    if (!container || !detectWebGL()) {
      setRenderMode('fallback');
      return () => {
        if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', handleMotionChange);
        }
      };
    }

    let handlePointerMove: ((event: PointerEvent) => void) | null = null;
    let handleResize: (() => void) | null = null;

    try {
      const width = container.clientWidth || window.innerWidth || 1440;
      const height = container.clientHeight || window.innerHeight || 900;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.domElement.className = 'block h-full w-full pointer-events-none';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.15, 8.2);

      const orbitGroup = new THREE.Group();
      scene.add(orbitGroup);

      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.75, 0.014, 16, 128),
        new THREE.MeshBasicMaterial({ color: 0xa1a1aa, transparent: true, opacity: 0.52 }),
      );
      outerRing.rotation.set(1.18, 0.24, 0);

      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.75, 0.012, 16, 128),
        new THREE.MeshBasicMaterial({ color: 0x09090b, transparent: true, opacity: 0.16 }),
      );
      innerRing.rotation.set(1.32, -0.35, 0);

      const cobaltArc = new THREE.Mesh(
        new THREE.TorusGeometry(3.25, 0.011, 12, 96, Math.PI * 1.15),
        new THREE.MeshBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.34 }),
      );
      cobaltArc.rotation.set(1.05, 0.55, 0);

      const cobaltParticles = buildOrbitalParticles(72, 3.0, 1.4, 0x4f46e5, 0.045, 0.4, 0.2);
      const neutralParticles = buildOrbitalParticles(48, 2.5, 1.6, 0x71717a, 0.035, 0.32, 1.4);

      orbitGroup.add(outerRing, innerRing, cobaltArc, cobaltParticles, neutralParticles);
      setRenderMode('webgl');

      renderer.render(scene, camera);

      let targetX = 0;
      let targetY = 0;

      handlePointerMove = (event: PointerEvent) => {
        const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
        targetX = ny * 0.08;
        targetY = nx * 0.12;
      };
      window.addEventListener('pointermove', handlePointerMove, { passive: true });

      handleResize = () => {
        if (!container || !renderer || !camera) return;
        const nextW = container.clientWidth || window.innerWidth || 1440;
        const nextH = container.clientHeight || window.innerHeight || 900;
        camera.aspect = nextW / Math.max(nextH, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH, false);
        renderer.render(scene!, camera);
      };

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      } else {
        window.addEventListener('resize', handleResize);
      }

      const tick = () => {
        if (isReduced || !renderer || !scene || !camera) return;
        outerRing.rotation.z += 0.0009;
        innerRing.rotation.z -= 0.0012;
        cobaltArc.rotation.z += 0.0014;
        cobaltParticles.rotation.y += 0.0007;
        neutralParticles.rotation.y -= 0.0005;
        orbitGroup.rotation.x += (targetX - orbitGroup.rotation.x) * 0.04;
        orbitGroup.rotation.y += (targetY - orbitGroup.rotation.y) * 0.04;
        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(tick);
      };

      if (!isReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    } catch {
      setRenderMode('fallback');
    }

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
      if (handlePointerMove) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      if (handleResize) {
        window.removeEventListener('resize', handleResize);
      }
      resizeObserver?.disconnect();
      if (scene) {
        disposeObject3D(scene);
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="hero-canvas-3d"
      data-render-mode={renderMode}
      data-motion={reducedMotion ? 'reduced' : 'normal'}
      className={className}
    >
      {renderMode === 'fallback' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <ellipse
            cx="720"
            cy="450"
            rx="440"
            ry="320"
            fill="none"
            stroke="#A1A1AA"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          <ellipse
            cx="720"
            cy="450"
            rx="325"
            ry="240"
            fill="none"
            stroke="#09090B"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
          <path
            d="M 210 520 Q 720 260 1230 500"
            fill="none"
            stroke="#4F46E5"
            strokeOpacity="0.25"
            strokeWidth="1.2"
          />
        </svg>
      )}
    </div>
  );
}
