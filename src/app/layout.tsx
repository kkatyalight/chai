import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Чайный адвент",
  description: "16 чаёв из частной коллекции: загадка, знакомство, оценка и полное досье.",
};

export const viewport: Viewport = {
  themeColor: "#071710",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=Noto+Serif+SC:wght@500;700&family=Philosopher:wght@400;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
