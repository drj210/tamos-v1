import "./globals.css";
import type { Metadata } from "next";
import DemoBar from "@/components/demo/DemoBar";

export const metadata: Metadata = {
  title: "TaMOS Demo",
  description: "TaMOS demo environment",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <DemoBar />
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
