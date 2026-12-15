"use client";

import { useState, type FormEvent } from "react";
import { HeartPulse, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/auth/auth-context";

const inputClass = "w-full rounded-xl border border-line bg-white px-4 py-3 text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50";

export function RegistrationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { registerUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const phone = searchParams.get("phone") ?? "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedName.length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!phone) {
      setError("Your verified mobile number is missing. Please start again.");
      return;
    }

    setIsSubmitting(true);
    await registerUser({ name: normalizedName, email: normalizedEmail, phone }, rememberMe);
    router.replace("/app");
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-12 inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4" aria-label="Medicine Platform home">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white shadow-soft"><HeartPulse size={22} strokeWidth={2.5} /></span>
        <span className="text-lg font-bold tracking-tight text-ink">Medicine Platform</span>
      </Link>
      <div className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-brand"><ShieldCheck size={15} aria-hidden="true" /> Mobile verified</div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Create your account</h1>
        <p className="mt-2 leading-6 text-slate-600">Add a few details to finish setting up your care workspace.</p>
      </div>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="registration-phone" className="mb-2 block text-sm font-semibold text-ink">Verified mobile number</label>
          <input className={`${inputClass} bg-slate-50`} id="registration-phone" readOnly value={phone} />
        </div>
        <div>
          <label htmlFor="registration-name" className="mb-2 block text-sm font-semibold text-ink">Full name</label>
          <input autoComplete="name" className={inputClass} id="registration-name" onChange={(event) => setName(event.target.value)} placeholder="Your full name" required value={name} />
        </div>
        <div>
          <label htmlFor="registration-email" className="mb-2 block text-sm font-semibold text-ink">Email address</label>
          <input autoComplete="email" className={inputClass} id="registration-email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600"><input checked={rememberMe} className="size-4 accent-brand" onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" /> Remember me</label>
        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
        <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft transition hover:bg-brandDark disabled:cursor-wait disabled:opacity-75" disabled={isSubmitting} type="submit">{isSubmitting ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Creating account...</> : "Create account"}</button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600">Already registered? <Link className="font-semibold text-brand" href="/sign-in">Sign in</Link></p>
    </div>
  );
}
