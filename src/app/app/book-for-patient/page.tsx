import { Suspense } from "react";
import { RegistrationForm } from "@/components/auth/registration-form";

export default function BookForPatientPage() {
  return <div className="mx-auto max-w-5xl"><Suspense fallback={<p className="text-sm text-slate-600">Loading patient form...</p>}><RegistrationForm adminBooking /></Suspense></div>;
}
