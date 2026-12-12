import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Big_Shoulders_Stencil, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz"],
});

const stencil = Big_Shoulders_Stencil({
  variable: "--font-stencil",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LOCKIT · Helmet lockers that open with your School ID",
  description:
    "LOCKIT is a stackable helmet locker for students who ride a motorcycle to school. Tap your School ID, the door opens, your helmet stays dry and safe.",
};

export const viewport: Viewport = {
  themeColor: "#E8EDEF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${stencil.variable} ${body.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
