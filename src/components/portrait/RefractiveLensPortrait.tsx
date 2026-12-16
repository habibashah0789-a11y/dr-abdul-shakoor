"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { animate } from "framer-motion";
import { Award } from "lucide-react";

const PHOTO_URL = "/images/professor-shakoor.jpg";
const SPRING = { type: "spring" as const, stiffness: 120, damping: 20 };

const VERTEX_SHADER = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  varying vec2 vUv;
  uniform sampler2D photo;
  uniform vec2 lens;
  uniform float lensOpacity;
  uniform float aspect;
  uniform float imageAspect;

  vec3 sampleScene(vec2 canvasUv) {
    // Cover-fit UV mapping anchored near top so portrait head is framed cleanly
    vec2 uv = canvasUv;
    if (aspect > imageAspect) {
      float scale = aspect / imageAspect;
      uv.y = (canvasUv.y - 1.0) / scale + 1.0;
    } else {
      float scale = imageAspect / aspect;
      uv.x = (canvasUv.x - 0.5) / scale + 0.5;
    }
    return texture2D(photo, clamp(uv, vec2(0.0), vec2(1.0))).rgb;
  }

  vec2 refractedUv(vec2 canvasUv, vec2 local, float ior) {
    float r2 = dot(local, local);
    float angle = atan(local.y, local.x);
    float distortion = sin(angle * 6.0 + r2 * 8.0) * 0.65;
    vec2 distorted = local * (1.0 + distortion * r2 * 0.16);
    vec3 normal = normalize(vec3(
      distorted,
      sqrt(max(0.0, 1.0 - r2))
    ));
    vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / ior);
    float edgeMagnification = mix(
      0.75,
      2.4,
      smoothstep(0.2, 1.0, r2)
    );

    return canvasUv +
      ray.xy * 0.075 * edgeMagnification /
      vec2(aspect, 1.0);
  }

  void main() {
    vec2 scale = vec2(aspect, 1.0);
    vec2 local = (vUv - lens) * scale / 0.16;
    float r2 = dot(local, local);
    float radius = sqrt(r2);
    float mask = 1.0 - smoothstep(0.985, 1.0, radius);
    vec3 base = sampleScene(vUv);

    float chromaticAberration = 0.65;
    float spread = chromaticAberration * 0.08;
    vec3 red = sampleScene(refractedUv(vUv, local, 1.14 - spread));
    vec3 green = sampleScene(refractedUv(vUv, local, 1.14));
    vec3 blue = sampleScene(refractedUv(vUv, local, 1.14 + spread));
    vec3 glass = vec3(red.r, green.g, blue.b);

    float normalZ = sqrt(max(0.0, 1.0 - r2));
    float fresnel = pow(1.0 - normalZ, 3.0);
    float highlight = pow(max(
      dot(
        normalize(vec3(local, normalZ)),
        normalize(vec3(-0.45, -0.65, 1.0))
      ),
      0.0
    ), 24.0);
    glass += vec3(fresnel * 0.1 + highlight * 0.12);

    gl_FragColor = vec4(mix(base, glass, mask * lensOpacity), 1.0);

    #include <colorspace_fragment>
  }
`;

export function RefractiveLensPortrait({
  name,
  credentials,
  department,
  onFallback,
}: {
  name: string;
  credentials: string;
  department: string;
  onFallback?: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let texture: THREE.Texture | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let animX: { stop: () => void } | null = null;
    let animY: { stop: () => void } | null = null;

    const handleResize = () => {
      if (!renderer || !canvas || !material) return;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      material.uniforms.aspect.value = width / height;
    };

    const start = async () => {
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(0x0b192c, 1);

        const loaded = await new THREE.TextureLoader().loadAsync(PHOTO_URL);
        if (disposed) {
          loaded.dispose();
          return;
        }

        const imgWidth = loaded.image.naturalWidth || loaded.image.width;
        const imgHeight = loaded.image.naturalHeight || loaded.image.height;
        if (!imgWidth || !imgHeight) {
          loaded.dispose();
          throw new Error("Invalid photograph dimensions");
        }

        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.wrapS = THREE.ClampToEdgeWrapping;
        loaded.wrapT = THREE.ClampToEdgeWrapping;
        loaded.magFilter = THREE.LinearFilter;
        loaded.needsUpdate = true;
        texture = loaded;

        const uniforms = {
          photo: { value: texture },
          lens: { value: new THREE.Vector2(0.5, 0.5) },
          lensOpacity: { value: 0 },
          aspect: { value: 0.8 },
          imageAspect: { value: imgWidth / imgHeight },
        };

        material = new THREE.ShaderMaterial({
          uniforms,
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          depthTest: false,
          depthWrite: false,
        });

        const scene = new THREE.Scene();
        const camera = new THREE.Camera();
        geometry = new THREE.PlaneGeometry(2, 2);
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        handleResize();
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(stage);
        window.addEventListener("resize", handleResize);

        const moveLens = (targetX: number, targetY: number) => {
          animX?.stop();
          animY?.stop();
          animX = animate(uniforms.lens.value.x, targetX, {
            ...SPRING,
            onUpdate: (latest) => {
              uniforms.lens.value.x = latest;
            },
          });
          animY = animate(uniforms.lens.value.y, targetY, {
            ...SPRING,
            onUpdate: (latest) => {
              uniforms.lens.value.y = latest;
            },
          });
        };

        let animOpacity: { stop: () => void } | null = null;

        const setLensVisibility = (target: number) => {
          animOpacity?.stop();
          animOpacity = animate(uniforms.lensOpacity.value, target, {
            duration: 0.22,
            ease: "easeOut",
            onUpdate: (latest) => {
              uniforms.lensOpacity.value = latest;
            },
          });
        };

        const onPointerEnter = (event: PointerEvent) => {
          const rect = canvas.getBoundingClientRect();
          const nx = THREE.MathUtils.clamp(
            (event.clientX - rect.left) / rect.width,
            0,
            1
          );
          const ny = THREE.MathUtils.clamp(
            1 - (event.clientY - rect.top) / rect.height,
            0,
            1
          );
          uniforms.lens.value.set(nx, ny);
          setLensVisibility(1);
        };

        const onPointerMove = (event: PointerEvent) => {
          const rect = canvas.getBoundingClientRect();
          const nx = THREE.MathUtils.clamp(
            (event.clientX - rect.left) / rect.width,
            0,
            1
          );
          const ny = THREE.MathUtils.clamp(
            1 - (event.clientY - rect.top) / rect.height,
            0,
            1
          );
          if (uniforms.lensOpacity.value < 0.05) {
            setLensVisibility(1);
          }
          moveLens(nx, ny);
        };

        const onPointerLeave = () => {
          setLensVisibility(0);
        };

        canvas.addEventListener("pointerenter", onPointerEnter);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerleave", onPointerLeave);

        const renderLoop = () => {
          if (disposed || !renderer) return;
          renderer.render(scene, camera);
          setIsReady(true);
          rafId = requestAnimationFrame(renderLoop);
        };
        rafId = requestAnimationFrame(renderLoop);

        return () => {
          animOpacity?.stop();
          canvas.removeEventListener("pointerenter", onPointerEnter);
          canvas.removeEventListener("pointermove", onPointerMove);
          canvas.removeEventListener("pointerleave", onPointerLeave);
        };
      } catch {
        if (!disposed && onFallback) {
          onFallback();
        }
      }
    };

    let detachListeners: (() => void) | undefined;
    start().then((cleanup) => {
      detachListeners = cleanup;
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      animX?.stop();
      animY?.stop();
      detachListeners?.();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      geometry?.dispose();
      material?.dispose();
      texture?.dispose();
      renderer?.dispose();
    };
  }, [onFallback]);

  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div
        aria-hidden="true"
        className="absolute -bottom-3 -right-3 inset-0 border border-[#9A7B2C]/40 bg-[#0B192C]"
      />

      <div className="relative overflow-hidden border border-slate-200 bg-[#0B192C] shadow-xl">
        <div
          ref={stageRef}
          className="relative aspect-[4/5] w-full overflow-hidden bg-[#0B192C]"
        >
          <canvas
            ref={canvasRef}
            aria-label={`Interactive refractive lens portrait of ${name}`}
            className={`absolute inset-0 block h-full w-full touch-none transition-opacity duration-300 ${
              isReady ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B192C] via-[#0B192C]/70 to-transparent"
          />
        </div>

        <div className="relative border-t border-slate-700/80 bg-[#0B192C] px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-editorial text-lg font-semibold text-white">
                {name}
              </p>
              <p className="text-[11px] font-medium uppercase tracking-widest text-[#C5A059]">
                {credentials}
              </p>
            </div>
            <Award className="h-5 w-5 shrink-0 text-[#C5A059]" />
          </div>
          <p className="mt-1 text-xs text-slate-300">{department}</p>
        </div>
      </div>
    </div>
  );
}
