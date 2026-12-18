import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SNS · Specified Nihon-go Skills",
    template: "%s · SNS",
  },
  description:
    "A private, personal Japanese-learning studio. Learn Seriously. Play Freely. Progress Intelligently.",
  // Private application: keep it out of search indexes.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body data-theme="system" className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
