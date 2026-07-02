import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const vocaFont = Outfit({
  variable: "--font-voca",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "voca — voice companion",
  description:
    "A premium voice-first AI companion powered by Vapi. Speak naturally with voca.",
  icons: {
    icon: "/talkinglabs-logo.png",
    apple: "/talkinglabs-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${vocaFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
