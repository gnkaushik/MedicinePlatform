import { AppShell } from "@/components/app/app-shell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your care workspace | Medicine Platform",
  description: "Manage your Medicine Platform account and healthcare preferences."
};

export default function AuthenticatedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
