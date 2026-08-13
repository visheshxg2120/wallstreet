import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "WallStreet — Indian Market Screener & Investing Coach",
  description:
    "Screen NSE stocks and mutual funds with technical + fundamental analysis, learn candlestick patterns on real charts, and build a personalized investment strategy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Nav />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          WallStreet is an educational project. Not investment advice. Data via Yahoo Finance &amp; mfapi.in when available.
        </footer>
      </body>
    </html>
  );
}
