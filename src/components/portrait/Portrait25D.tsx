"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Award } from "lucide-react";
import { PortraitLighting } from "./PortraitLighting";

export function Portrait25D({
  name,
  credentials,
  department,
  intensity = 1,
}: {
  name: string;
  credentials: string;
  department: string;
  intensity?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);
  const smoothSpotX = useSpring(spotX, { stiffness: 260, damping: 28 });
  const smoothSpotY = useSpring(spotY, { stiffness: 260, damping: 28 });

  const maxTilt = 5 * intensity;
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  const bgShift = 8 * intensity;
  const fgShift = 10 * intensity;
  const bgX = useTransform(smoothX, [-0.5, 0.5], [-bgShift, bgShift]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [-bgShift, bgShift]);
  const fgX = useTransform(smoothX, [-0.5, 0.5], [fgShift, -fgShift]);
  const fgY = useTransform(smoothY, [-0.5, 0.5], [fgShift, -fgShift]);

  // Subtle scroll-linked vertical positioning
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], [-10 * intensity, 10 * intensity]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    spotX.set(50);
    spotY.set(50);
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="VIEW"
      style={{ perspective: 1000, y: scrollY }}
      className="relative mx-auto w-full max-w-[360px]"
    >
      <motion.div
        aria-hidden="true"
        style={{ x: bgX, y: bgY }}
        className="absolute -bottom-3 -right-3 inset-0 border border-[#9A7B2C]/40 bg-[#0B192C]"
      />

      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative overflow-hidden border border-slate-200 bg-[#0B192C] shadow-xl"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-900">
          <Image
            src="/images/professor-shakoor.jpg"
            alt={`${name} — ${credentials}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 360px"
            className="object-cover object-top"
          />

          {/* Subtle Split-Glass Architectural Panes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-3"
          >
            <motion.div
              initial={{ opacity: 0.35, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="border-r border-white/15 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent"
            />
            <motion.div
              initial={{ opacity: 0.35, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="border-r border-white/15 bg-gradient-to-b from-transparent via-white/[0.02] to-white/[0.05]"
            />
            <motion.div
              initial={{ opacity: 0.35, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="bg-gradient-to-bl from-white/[0.1] via-transparent to-[#C5A059]/[0.06]"
            />
          </div>

          <PortraitLighting spotX={smoothSpotX} spotY={smoothSpotY} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B192C] via-[#0B192C]/70 to-transparent"
          />
        </div>

        <motion.div
          style={{ x: fgX, y: fgY }}
          className="relative border-t border-slate-700/80 bg-[#0B192C] px-5 py-4 text-white"
        >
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
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
