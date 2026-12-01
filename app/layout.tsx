import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const title = `${BRAND.name} — Grow your Instagram`;
const description = "Follower packages for your Instagram profile. No password required.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f8f7f4] text-[#161513] antialiased">
        {children}
      </body>
    </html>
  );
}
