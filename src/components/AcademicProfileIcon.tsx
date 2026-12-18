import React from "react";
import { GraduationCap, Globe, Landmark, ExternalLink } from "lucide-react";

export function AcademicProfileIcon({
  label,
  className = "h-4 w-4",
}: {
  label: string;
  className?: string;
}) {
  switch (label) {
    case "Google Scholar":
      return <GraduationCap className={className} aria-hidden="true" />;
    case "ORCID":
      return (
        <span
          aria-hidden="true"
          className={`inline-flex items-center justify-center rounded-full bg-[#A6CE39] text-[10px] font-bold leading-none text-white ${className}`}
        >
          iD
        </span>
      );
    case "Web of Science":
      return <Globe className={className} aria-hidden="true" />;
    case "ResearchGate":
      return (
        <span
          aria-hidden="true"
          className={`inline-flex items-center justify-center rounded-sm bg-[#00CCBB] text-[10px] font-bold leading-none text-[#0B192C] ${className}`}
        >
          RG
        </span>
      );
    case "UET Peshawar":
      return <Landmark className={className} aria-hidden="true" />;
    case "LinkedIn":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
        >
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    default:
      return <ExternalLink className={className} aria-hidden="true" />;
  }
}
