import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Toolkit — 7 narzędzi AI",
  description: "Platforma AI do tworzenia treści i obrazów.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
