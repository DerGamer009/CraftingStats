import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CraftingStats",
  description:
    "Open-source, self-hostable analytics for Minecraft plugins, mods and server software.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
