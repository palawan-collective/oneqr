import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OneQR — one code, everything",
  description:
    "One branded QR code for your menu, room orders, payments, tours, reviews and guest messages. Set up in minutes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
