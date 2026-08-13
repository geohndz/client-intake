import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const helvena = localFont({
  src: [
    {
      path: "../../TTF/Helvena-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../TTF/Helvena-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../TTF/Helvena-Semibold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-helvena",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Geo Hernandez — Project Inquiry",
    template: "%s · Geo Hernandez",
  },
  description:
    "Share your project details with Geo Hernandez. A thoughtful client intake experience for brand, web, and design work.",
  icons: {
    icon: [{ url: "/logo.svg" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${helvena.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
