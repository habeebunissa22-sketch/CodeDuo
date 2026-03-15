import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FINPILOT - AI Finance Copilot",
  description: "FINPILOT helps students with finance coaching, market analysis, schemes discovery, and progress tracking.",
  keywords: ["FINPILOT", "finance", "student finance", "market analysis", "Next.js", "TypeScript"],
  authors: [{ name: "FINPILOT Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "FINPILOT",
    description: "AI-powered finance copilot for students",
    url: "https://chat.z.ai",
    siteName: "FINPILOT",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FINPILOT",
    description: "AI-powered finance copilot for students",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
