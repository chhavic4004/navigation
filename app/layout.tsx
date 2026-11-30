import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "MichiRaku", description: "Indoor navigation and hospital appointments." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
