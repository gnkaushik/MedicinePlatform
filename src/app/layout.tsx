import type { Metadata } from "next";
import { AuthProvider } from "@/auth/auth-context";
import { HealthcareBookingProvider } from "@/services/booking-context";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.URL ?? "http://localhost:3000"),
  applicationName: "Medicine Platform",
  title: "Medicine Platform | Everyday care, made clearer",
  description: "Explore home collection lab tests and manage your healthcare account in one calm experience.",
  openGraph: {
    type: "website",
    siteName: "Medicine Platform",
    title: "Medicine Platform | Everyday care, made clearer",
    description: "Explore home collection lab tests and manage your healthcare account in one calm experience."
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><AuthProvider><HealthcareBookingProvider>{children}</HealthcareBookingProvider></AuthProvider></body>
    </html>
  );
}
