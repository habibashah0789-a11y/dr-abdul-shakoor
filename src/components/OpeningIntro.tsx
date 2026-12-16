"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const CORPORATE_EASE = [0.22, 1, 0.36, 1] as const;
const NAME_TEXT = "Dr. Abdul Shakoor";

export function OpeningIntro() {
  const shouldReduceMotion = useReducedMotion();
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (shouldReduceMotion) {
      setShow(false);
      return;
    }
    const timer = setTimeout(() => {
      setShow(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="dialog"
          aria-label="Opening introduction"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.55, ease: CORPORATE_EASE },
          }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center text-[#0B192C]"
        >
          {/* Top Navy & Gold Architectural Accent Bar */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-[#0B192C]"
          />

          {/* Subtle Architectural Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 border border-slate-200 sm:inset-10"
          />

          {/* Skip Button */}
          <button
            type="button"
            onClick={() => setShow(false)}
            className="absolute right-8 top-8 z-20 border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-slate-600 transition-colors hover:border-[#0B192C] hover:text-[#0B192C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B192C] sm:right-14 sm:top-14"
          >
            Skip
          </button>

          <div className="relative z-10 max-w-3xl px-4">
            {/* Institutional Monogram matching Navbar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: CORPORATE_EASE }}
              className="mx-auto mb-6 flex h-12 w-12 items-center justify-center border border-[#9A7B2C]/50 bg-[#0B192C] font-editorial text-base font-semibold tracking-wider text-white"
            >
              AS
            </motion.div>

            {/* Letter-by-letter Name Reveal in Deep Navy Newsreader */}
            <h2
              aria-label={NAME_TEXT}
              className="font-editorial text-4xl font-semibold tracking-tight text-[#0B192C] sm:text-5xl md:text-6xl"
            >
              {NAME_TEXT.split("").map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: 0.2 + idx * 0.03,
                    ease: CORPORATE_EASE,
                  }}
                  className="inline-block"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </h2>

            {/* Restrained Gold Hairline Divider */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.8, ease: CORPORATE_EASE }}
              className="mx-auto mt-4 h-[2px] w-24 origin-center bg-[#9A7B2C]"
            />

            {/* Academic Credentials & Designation */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 1.05, ease: CORPORATE_EASE }}
              className="mt-5 text-sm font-medium text-[#1E293B] sm:text-base"
            >
              Professor of Materials &amp; Manufacturing
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 1.25, ease: CORPORATE_EASE }}
              className="mt-1.5 text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]"
            >
              PhD | PFHEA | FPAE | FIEP
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 1.5, ease: CORPORATE_EASE }}
              className="font-editorial mt-5 text-sm italic text-slate-500 sm:text-base"
            >
              University of Engineering &amp; Technology (UET), Peshawar
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
