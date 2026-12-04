import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { ExperienceProvider } from "@nexus/experience/components/experience/experience-provider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0D1418",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: { default: "mygamingslot Studio", template: "%s · mygamingslot Studio" },
  description: "The operating workspace for Indian gaming cafés — Book My Game Studio Demo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-studio-theme="dark"
      className={[spaceGrotesk.variable, plusJakartaSans.variable, jetbrainsMono.variable, "h-full antialiased"].join(" ")}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        <ExperienceProvider>{children}</ExperienceProvider>
      </body>
    </html>
  );
}
