import { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import OfflineBanner from "@/components/OfflineBanner";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "My Genealogy",
    template: "%s | My Genealogy",
  },
  description:
    "Gère et explore ta généalogie familiale : personnes, familles et arbres généalogiques.",
  keywords: ["généalogie", "arbre généalogique", "famille", "My Genealogy"],
  applicationName: "My Genealogy",
  authors: [{ name: "Mat95rix7" }],
  creator: "Mat95rix7",
  appleWebApp: {
    capable: true,
    title: "Généalogie",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      {
        url: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#1e2430",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fr">
      <body className={`${geistSans.variable} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-white focus:shadow-lg"
        >
          Aller au contenu principal
        </a>
        <PwaRegister />
        <OfflineBanner />
        <AuthProvider>
          <Suspense
            fallback={
              <div className="w-full h-[60px] bg-gradient-to-r from-brand to-secondary border-b-4 border-brand shadow-lg" />
            }
          >
            <Navbar />
          </Suspense>
          <main id="main" className="flex-1 flex flex-col">
            {children}
          </main>
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
