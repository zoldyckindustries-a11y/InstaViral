import type { Metadata, Viewport } from "next";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const title = `${BRAND.name} — Watch your Instagram explode with followers`;
const description =
  "Real and niche-targeted follower packages for your Instagram profile. 100% safe, no password required.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
  icons: {
    icon: "/brand/instaviral-icon-bolt.svg",
    apple: "/brand/instaviral-icon-bolt.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08050f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#07050d] text-[#f8f7fc] antialiased">
        {children}
      </body>
    </html>
  );
}
