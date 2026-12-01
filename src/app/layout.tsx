import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import AppToaster from "@/components/ui/AppToaster";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BraidBook",
  description: "Discover and book local braiders, salons, and self-care services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} antialiased`}>
        <AppToaster />
        {children}
      </body>
    </html>
  );
}
