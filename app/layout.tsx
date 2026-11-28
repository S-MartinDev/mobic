import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mobic AI",
  description: "AQA Biology, AQA Chemistry and Edexcel Maths A-Level examiner.",
};
export const viewport: Viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
