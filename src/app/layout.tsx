import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "S-Bahn Typer",
  description: "Type your way through the German S-Bahn network",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
