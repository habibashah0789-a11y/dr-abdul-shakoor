"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { PortraitFallback } from "./portrait/PortraitFallback";
import { Portrait25D } from "./portrait/Portrait25D";

const RefractiveLensPortrait = dynamic(
  () =>
    import("./portrait/RefractiveLensPortrait").then(
      (mod) => mod.RefractiveLensPortrait
    ),
  { ssr: false }
);

export function InteractivePortrait({
  name,
  credentials,
  department,
}: {
  name: string;
  credentials: string;
  department: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<"fallback" | "tablet" | "webgl">("fallback");
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setMode("fallback");
      return;
    }

    const updateMode = () => {
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      if (!canHover || window.innerWidth < 768) {
        setMode("fallback");
      } else if (window.innerWidth < 1024) {
        setMode("tablet");
      } else {
        setMode("webgl");
      }
    };

    updateMode();
    window.addEventListener("resize", updateMode, { passive: true });
    return () => window.removeEventListener("resize", updateMode);
  }, [shouldReduceMotion]);

  if (mode === "fallback") {
    return (
      <PortraitFallback
        name={name}
        credentials={credentials}
        department={department}
      />
    );
  }

  if (mode === "tablet" || webglFailed) {
    return (
      <Portrait25D
        name={name}
        credentials={credentials}
        department={department}
        intensity={mode === "tablet" ? 0.5 : 1}
      />
    );
  }

  return (
    <RefractiveLensPortrait
      name={name}
      credentials={credentials}
      department={department}
      onFallback={() => setWebglFailed(true)}
    />
  );
}
