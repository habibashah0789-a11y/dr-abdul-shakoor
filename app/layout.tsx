import type { Metadata } from "next";
import { Newsreader, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/src/components/Navbar";
import { Footer } from "@/src/components/Footer";
import {
  ScrollProgressBar,
  CorporateCursor,
  BackToTop,
} from "@/src/components/MotionPrimitives";
import { ThemeProvider } from "@/src/components/ThemeProvider";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Dr. Abdul Shakoor | Professor of Materials & Manufacturing Engineering",
    template: "%s | Dr. Abdul Shakoor",
  },
  description:
    "Executive academic portfolio of Dr. Abdul Shakoor (PhD, PFHEA, FPAE, FIEP) — Professor of Materials & Manufacturing Engineering at UET Peshawar, WIPO IP Master Trainer, and British Council Climate Education Master Facilitator.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0B192C]">
        <ThemeProvider>
          <ScrollProgressBar />
          <CorporateCursor />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTop />
        </ThemeProvider>
      </body>
    </html>
  );
}
