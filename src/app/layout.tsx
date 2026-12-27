import type { Metadata } from "next";
import { mona } from "@/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harsha Sakamuri. Databases, Linux and servers",
  description: "Computer science student at VIT Chennai, graduating 2028. Looking for database, Linux and DevOps work.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable}>
      <body>{children}</body>
    </html>
  );
}
