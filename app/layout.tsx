import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PLATE_URL } from "../lib/assets";
import "./globals.css";

export const metadata: Metadata = {
  title: "X GYM — Stronger starts here",
  description:
    "X GYM. A copper-lit strength floor, coached racks and classes. Scroll the floor, meet the zones and pick your membership.",
  applicationName: "X GYM",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#150b04",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <link rel="preconnect" href="https://images.higgs.ai" />
        <link rel="preconnect" href="https://d8j0ntlcm91z4.cloudfront.net" />
        <link rel="preload" as="image" href={PLATE_URL} />
        {children}
      </body>
    </html>
  );
}
