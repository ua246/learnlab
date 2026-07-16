import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LearnLab | Science progress, made useful",
  description: "A shared progress dashboard for Year 11 AQA GCSE Science.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
