"use client";

import React from "react";
import { motion, MotionValue, useMotionTemplate } from "framer-motion";

export function PortraitLighting({
  spotX,
  spotY,
}: {
  spotX: MotionValue<number>;
  spotY: MotionValue<number>;
}) {
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${spotX}% ${spotY}%, rgba(255, 255, 255, 0.16), transparent 70%)`;

  return (
    <motion.div
      aria-hidden="true"
      style={{ background: spotlight }}
      className="pointer-events-none absolute inset-0"
    />
  );
}
