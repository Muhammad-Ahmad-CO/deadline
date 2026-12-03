import type { Metadata } from "next";

import localFont from "next/font/local";

import { Atmosphere } from "@/components/atmosphere";
import { MotionProvider } from "@/components/motion-provider";

import "./globals.css";

const inter = localFont({
  src: "../public/fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
});

const fraunces = localFont({
  src: "../public/fonts/fraunces-latin-wght-normal.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://deadline-nine-xi.vercel.app"),
  title: "DeadLine — Meet the ghost before the deadline",
  description:
    "A deadline tracker where every task's ghost grows stronger as time runs out.",
};

// Runs before first paint so saved settings apply without a flash. Mirrors
// lib/haunt.ts validation (intensity must be full|calm|off, reduceMotion a boolean).
const HAUNT_INIT = `try{var r=document.documentElement,h="full",m=false,v=JSON.parse(localStorage.getItem("deadline.haunt.v1")||"null");if(v&&typeof v==="object"){if(v.intensity==="calm"||v.intensity==="off")h=v.intensity;if(v.reduceMotion===true)m=true}if(matchMedia("(prefers-reduced-motion: reduce)").matches)m=true;r.dataset.haunt=h;r.dataset.motion=m?"reduced":"full"}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable}`}
      data-haunt="full"
      data-motion="full"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: HAUNT_INIT }} />
      </head>
      <body>
        <MotionProvider>
          <Atmosphere />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
