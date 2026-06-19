import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SubleaseHub — Find & post college subleases",
  description:
    "SubleaseHub is the marketplace for college students to find and post subleases near campus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
              <Link href="/" className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-sm text-white shadow-sm">
                  S
                </span>
                Sublease<span className="text-indigo-600">Hub</span>
              </Link>
              <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
                <Link href="/listings" className="transition-colors hover:text-indigo-600">
                  Browse
                </Link>
                <Link href="/listings/new" className="transition-colors hover:text-indigo-600">
                  Post a sublease
                </Link>
                <Link href="/dashboard" className="transition-colors hover:text-indigo-600">
                  Dashboard
                </Link>
              </nav>
              <p className="text-sm text-slate-400">
                © {new Date().getFullYear()} SubleaseHub — built for students.
              </p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
