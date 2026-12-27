import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri, Space_Grotesk } from "next/font/google";
import "./globals.css";

// Same fonts as rupantorsoft.com: Hind Siliguri (Bangla + Latin body), Anek Bangla (headings) and Space Grotesk (display).
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-hind", display: "swap" });
const anek = Anek_Bangla({ subsets: ["bengali", "latin"], weight: ["600", "700"], variable: "--font-anek", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Rupantorsoft", template: "%s | Rupantorsoft" },
  robots: { index: false },
  icons: { icon: "/auth/favicon-32.png" },
};

export const viewport: Viewport = { themeColor: "#060b18", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" className={`${hind.variable} ${grotesk.variable} ${anek.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
