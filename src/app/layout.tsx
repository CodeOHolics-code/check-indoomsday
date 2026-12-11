import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DOOMSDAY // Entry Control",
  description: "QR check-in and entry control for the Doomsday protraining event.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
