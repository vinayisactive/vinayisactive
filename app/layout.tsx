import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next"
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Vinayisactive",
  description: "Vinayisactive",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}