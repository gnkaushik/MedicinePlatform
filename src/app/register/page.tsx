import { Suspense } from "react";
import { RegistrationForm } from "@/components/auth/registration-form";

export default function RegisterPage() {
  return <main className="min-h-screen bg-cloud px-5 py-4 sm:px-8 sm:py-6"><div className="mx-auto max-w-5xl"><Suspense fallback={<p className="text-sm text-slate-600">Loading registration...</p>}><RegistrationForm /></Suspense></div></main>;
}
