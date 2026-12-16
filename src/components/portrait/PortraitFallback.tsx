import React from "react";
import Image from "next/image";
import { Award } from "lucide-react";

export function PortraitFallback({
  name,
  credentials,
  department,
}: {
  name: string;
  credentials: string;
  department: string;
}) {
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div
        aria-hidden="true"
        className="absolute -bottom-3 -right-3 inset-0 border border-[#9A7B2C]/40 bg-[#0B192C]"
      />
      <div className="relative overflow-hidden border border-slate-200 bg-[#0B192C] shadow-xl">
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
            <div className="border-r border-white/15 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent" />
            <div className="border-r border-white/15 bg-gradient-to-b from-transparent via-white/[0.02] to-white/[0.05]" />
            <div className="bg-gradient-to-bl from-white/[0.1] via-transparent to-[#C5A059]/[0.06]" />
          </div>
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
