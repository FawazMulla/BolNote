import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BolNote — OPD history capture",
  description: "A nurse-reviewed OPD note draft from live Wispr Flow dictation.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
