"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { ArrowUp, ChevronDown } from "lucide-react";

const CORPORATE_EASE = [0.22, 1, 0.36, 1] as const;

export function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-24px" }}
      transition={{ duration: 0.4, delay, ease: CORPORATE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function WordReveal({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(" ");

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              delay: idx * 0.06,
              ease: CORPORATE_EASE,
            }}
            className="inline-block"
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.05,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-24px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.35, ease: CORPORATE_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-[#9A7B2C]"
      style={{ scaleX }}
    />
  );
}

export function BackToTop() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 420);
  });

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 right-6 z-50 flex h-10 w-10 items-center justify-center border border-[#9A7B2C]/50 bg-[#0B192C] text-white shadow-md transition-colors hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7B2C]"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function CorporateCursor() {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isInput, setIsInput] = useState(false);
  const [isDarkSurface, setIsDarkSurface] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);

  // Direct MotionValues prevent React re-renders on every pointer movement
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 360, damping: 30, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 30, mass: 0.45 });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      const onInput = Boolean(target?.closest("input, textarea, select"));
      setIsInput((prev) => (prev === onInput ? prev : onInput));

      const labelEl = target?.closest("[data-cursor]") as HTMLElement | null;
      const nextLabel = labelEl?.getAttribute("data-cursor") ?? null;
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));

      const interactive = Boolean(
        nextLabel || target?.closest("a, button, [role='button']")
      );
      setIsInteractive((prev) => (prev === interactive ? prev : interactive));

      const onDark = Boolean(
        document.documentElement.classList.contains("dark") ||
          target?.closest(".bg-\\[\\#0B192C\\], footer")
      );
      setIsDarkSurface((prev) => (prev === onDark ? prev : onDark));
    };

    const onDown = () => {
      setIsPressed(true);
      setRippleKey((k) => k + 1);
    };
    const onUp = () => setIsPressed(false);
    const onLeave = () => setIsVisible(false);
    const onEnter = () => setIsVisible(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [shouldReduceMotion, rawX, rawY, isVisible]);

  if (!enabled || !isVisible || isInput) return null;

  const ringSize = label ? 74 : isInteractive ? 38 : 22;

  return (
    <>
      {/* Subtle Golden Ambient Spotlight */}
      <motion.div
        aria-hidden="true"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        className="pointer-events-none fixed left-0 top-0 z-[65] h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.06)_0%,transparent_70%)]"
      />

      {/* Smooth Outer Ring + Contextual Label */}
      <motion.div
        aria-hidden="true"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          scale: isPressed ? 0.85 : 1,
          borderColor: isDarkSurface
            ? "rgba(197, 160, 89, 0.75)"
            : "rgba(154, 123, 44, 0.75)",
          backgroundColor: label
            ? isDarkSurface
              ? "rgba(197, 160, 89, 0.92)"
              : "rgba(11, 25, 44, 0.92)"
            : isInteractive
            ? "rgba(154, 123, 44, 0.08)"
            : "rgba(154, 123, 44, 0)",
        }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="pointer-events-none fixed left-0 top-0 z-[70] flex items-center justify-center rounded-full border"
      >
        {label && (
          <span
            className={`px-1 text-center text-[8px] font-semibold uppercase leading-tight tracking-widest ${
              isDarkSurface ? "text-[#0B192C]" : "text-white"
            }`}
          >
            {label}
          </span>
        )}
      </motion.div>

      {/* Central Precision Dot */}
      {!label && (
        <motion.div
          aria-hidden="true"
          style={{
            x: rawX,
            y: rawY,
            translateX: "-50%",
            translateY: "-50%",
          }}
          animate={{ scale: isPressed ? 0.7 : 1 }}
          className={`pointer-events-none fixed left-0 top-0 z-[71] h-1.5 w-1.5 rounded-full ${
            isDarkSurface ? "bg-[#C5A059]" : "bg-[#9A7B2C]"
          }`}
        />
      )}

      {/* Subtle Click Ripple */}
      {rippleKey > 0 && (
        <motion.div
          key={rippleKey}
          aria-hidden="true"
          style={{
            x: rawX,
            y: rawY,
            translateX: "-50%",
            translateY: "-50%",
          }}
          initial={{ width: 14, height: 14, opacity: 0.5 }}
          animate={{ width: 52, height: 52, opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="pointer-events-none fixed left-0 top-0 z-[69] rounded-full border border-[#C5A059]"
        />
      )}
    </>
  );
}

export function SpotlightCard({
  children,
  className = "",
  cursorLabel,
  tilt = false,
}: {
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
  tilt?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const smoothX = useSpring(normX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(normY, { stiffness: 220, damping: 24 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [3, -3]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-3, 3]);
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${spotX}% ${spotY}%, rgba(154, 123, 44, 0.08), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
    if (tilt) {
      normX.set((e.clientX - rect.left) / rect.width - 0.5);
      normY.set((e.clientY - rect.top) / rect.height - 0.5);
    }
  };

  const handleMouseLeave = () => {
    if (tilt) {
      normX.set(0);
      normY.set(0);
    }
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor={cursorLabel}
      style={
        tilt && !shouldReduceMotion
          ? { rotateX, rotateY, transformPerspective: 900 }
          : undefined
      }
      className={`relative overflow-hidden ${className}`}
    >
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0"
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

export function MagneticButton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 300, damping: 20 });
  const smoothY = useSpring(y, { stiffness: 300, damping: 20 });
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setCanHover(mq.matches);
  }, [shouldReduceMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.14);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.14);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={canHover ? { x: smoothX, y: smoothY } : undefined}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ value }: { value: string }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return;

    // Parse all numeric segments so values like "11 / 18" animate both numbers
    const regex = /\d+(?:\.\d+)?/g;
    const matches = Array.from(value.matchAll(regex));
    if (matches.length === 0) return;

    const duration = 1100;
    const start = performance.now();

    let rafId: number;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      let result = "";
      let lastIndex = 0;
      for (const m of matches) {
        const idx = m.index ?? 0;
        const numStr = m[0];
        const target = parseFloat(numStr);
        const hasDecimal = numStr.includes(".");
        const current = target * eased;
        result += value.slice(lastIndex, idx);
        result += hasDecimal ? current.toFixed(1) : Math.round(current).toString();
        lastIndex = idx + numStr.length;
      }
      result += value.slice(lastIndex);

      setDisplay(result);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, value, shouldReduceMotion]);

  return <span ref={ref}>{display}</span>;
}

export function AccordionItem({
  title,
  subtitle,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C]"
      >
        <div>
          <span className="font-editorial text-lg font-semibold text-[#0B192C]">
            {title}
          </span>
          {subtitle && (
            <span className="mt-0.5 block text-xs font-medium text-[#9A7B2C]">
              {subtitle}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
            open ? "rotate-180 text-[#0B192C]" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: CORPORATE_EASE }}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="px-5 py-4 text-sm text-slate-600">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
