import { Suspense } from "react";
import { RegistrationForm } from "@/components/auth/registration-form";

export default function RegisterPage() {
  return <main className="grid min-h-screen place-items-center bg-cloud px-5 py-12"><Suspense fallback={<p className="text-sm text-slate-600">Loading registration...</p>}><RegistrationForm /></Suspense></main>;
}
