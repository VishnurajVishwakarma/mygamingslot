import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { ExperienceProvider } from "@nexus/experience/components/experience/experience-provider";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "mygamingslot Studio", template: "%s · mygamingslot Studio" },
  description: "The operating workspace for mygamingslot gaming venues.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={[geistSans.variable, geistMono.variable, spaceGrotesk.variable, "h-full antialiased"].join(" ")}>
      <body className="min-h-full flex flex-col"><ExperienceProvider>{children}</ExperienceProvider></body>
    </html>
  );
}
