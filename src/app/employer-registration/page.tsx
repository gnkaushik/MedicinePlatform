import type { Metadata } from "next";
import { EmployerRegistrationForm } from "@/components/auth/employer-registration-form";

export const metadata: Metadata = { title: "Become an Employer | Medicine Platform", description: "Create an employer admin account." };

export default function EmployerRegistrationPage() {
  return <main className="min-h-screen bg-cloud px-5 py-4 sm:px-8 sm:py-6"><div className="mx-auto max-w-5xl"><EmployerRegistrationForm /></div></main>;
}
