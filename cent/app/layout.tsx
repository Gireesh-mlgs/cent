import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "../components/Navbar";

export const metadata: Metadata = {
  title: "Cent — Money moves, borders don't.",
  description: "A clearer way to explore money transfers. Review fees, conversion estimates and sandbox wallet activity with Cent.",
  applicationName: "Cent",
  icons: { icon: "/cent-mark.svg", shortcut: "/cent-mark.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
