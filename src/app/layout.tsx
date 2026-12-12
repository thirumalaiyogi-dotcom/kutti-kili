import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import { RegisterSW } from "@/components/RegisterSW";
import { ReminderClock } from "@/components/ReminderClock";
import "./globals.css";

const latin = Inter({ variable: "--font-latin", subsets: ["latin"], display: "swap" });
const tamil = Noto_Sans_Tamil({
  variable: "--font-tamil",
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "குட்டி கிளி · Kutti Kili",
  description: "சின்னச் சின்ன நல்ல பழக்கங்கள், ஒரு அன்பான கிளித் துணை. Tiny good habits with a warm parrot companion.",
  applicationName: "Kutti Kili",
  appleWebApp: { capable: true, title: "குட்டி கிளி", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7ef" },
    { media: "(prefers-color-scheme: dark)", color: "#121714" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ta" className={`${latin.variable} ${tamil.variable} h-full antialiased`}>
      <body className="min-h-dvh">
        {children}
        <RegisterSW />
        <ReminderClock />
      </body>
    </html>
  );
}
