import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAG Frontend",
  description: "Upload documents and query retrieved answers with sources.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
