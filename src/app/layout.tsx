import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JuulVision | Project Intelligence",
  description: "A unified workspace for project delivery, controlled information and construction governance.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
