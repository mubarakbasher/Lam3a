import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AuthGuard } from "@/components/auth-guard";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lam3a Admin Dashboard",
  description: "SaaS Admin Panel for Lam3a Car Wash Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AuthGuard>{children}</AuthGuard>
      </body>
    </html>
  );
}
