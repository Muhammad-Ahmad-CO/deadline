import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "DeadLine — Meet the ghost before the deadline",
  description:
    "A deadline tracker where every task's ghost grows stronger as time runs out.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
