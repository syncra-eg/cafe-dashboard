import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { DashboardProvider } from "@/components/DashboardContext";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Syncra Business Dashboard",
  description: "Syncra Business Suite — Orders, Feedback, Analytics",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} h-full`}>
      <body
        className="h-full flex overflow-hidden"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <DashboardProvider>
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0 h-full">
            <TopBar />
            <main
              className="flex-1 overflow-y-auto scrollbar-thin"
              style={{ backgroundColor: "var(--surface-container-low)" }}
            >
              {children}
            </main>
          </div>
        </DashboardProvider>
      </body>
    </html>
  );
}
