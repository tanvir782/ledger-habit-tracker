import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ledger — Habit Tracker",
  description: "A daily ledger for the habits you're keeping.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-body">{children}</body>
    </html>
  );
}
