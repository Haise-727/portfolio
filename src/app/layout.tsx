import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";

const font = Familjen_Grotesk({ variable: "--font", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Harsha Sakamuri. Databases, Linux and servers",
  description:
    "Computer science student at VIT Chennai, graduating 2028. Looking for database, Linux and DevOps work.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
