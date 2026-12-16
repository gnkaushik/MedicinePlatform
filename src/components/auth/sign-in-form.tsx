"use client";

import { useEffect, useState, type FormEvent } from "react";
import { HeartPulse, LoaderCircle, Mail, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneInput } from "@/auth/service";

type LoginMethod = "phone" | "email";
type AccountRole = "customer" | "employer";

const inputClass = "w-full rounded-xl border border-line bg-white px-4 py-3 text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50";

export function SignInForm() {
  const router = useRouter();
  const { sendPhoneOtp, signIn } = useAuth();
  const [method, setMethod] = useState<LoginMethod>("phone");
  const [accountRole, setAccountRole] = useState<AccountRole>("customer");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("role") === "employer") {
      setAccountRole("employer");
    }
  }, []);

  function switchMethod(nextMethod: LoginMethod) {
    setMethod(nextMethod);
    setError(null);
    setOtpSent(false);
    setOtp("");
  }

  function switchRole(nextRole: AccountRole) {
    setAccountRole(nextRole);
    setMethod("phone");
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (method === "phone") {
      const normalizedPhone = normalizePhoneInput(phone);
      if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) {
        setError("Enter a valid 10-digit Indian mobile number.");
        return;
      }
      if (!otpSent) {
        setIsSubmitting(true);
        try {
          await sendPhoneOtp(normalizedPhone);
          setOtpSent(true);
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : "Unable to send the OTP. Please try again.");
        } finally {
          setIsSubmitting(false);
        }
        return;
      }

      if (!/^\d{4,10}$/.test(otp)) {
        setError("Enter the 6-digit OTP sent to your mobile.");
        return;
      }

      setIsSubmitting(true);
      try {
        await signIn({ method: "phone", phone: normalizedPhone, otp, rememberMe, role: accountRole });
        router.replace("/app");
      } catch (cause) {
        if (cause instanceof Error && cause.name === "RegistrationRequiredError") {
          if (accountRole === "customer") {
            router.replace(`/register?phone=${encodeURIComponent(normalizedPhone)}`);
            return;
          }
          setError("No employer account is registered with this mobile number.");
          setIsSubmitting(false);
          return;
        }
        setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
        setIsSubmitting(false);
      }
      return;
    }

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn({ method: "email", email: normalizedEmail, password, rememberMe, role: accountRole });
      router.replace("/app");
    } catch (cause) {
      if (accountRole === "employer" && cause instanceof Error && cause.name === "RegistrationRequiredError") {
        setError("No employer account matches that email and password.");
        setIsSubmitting(false);
        return;
      }
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-12 inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4" aria-label="Medicine Platform home">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white shadow-soft"><HeartPulse size={22} strokeWidth={2.5} /></span>
        <span className="text-lg font-bold tracking-tight text-ink">Medicine Platform</span>
      </Link>

      <div className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-brand">
          <ShieldCheck size={15} aria-hidden="true" /> Secure care workspace
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-2 leading-6 text-slate-600">Choose your account type to access the right workspace.</p>
      </div>

      <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Account type">
        <button type="button" role="tab" aria-selected={accountRole === "customer"} onClick={() => switchRole("customer")} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${accountRole === "customer" ? "bg-white text-brand shadow-sm" : "text-slate-500 hover:text-ink"}`}>Customer</button>
        <button type="button" role="tab" aria-selected={accountRole === "employer"} onClick={() => switchRole("employer")} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${accountRole === "employer" ? "bg-white text-brand shadow-sm" : "text-slate-500 hover:text-ink"}`}>Employer (admin)</button>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Sign-in method">
        <button type="button" role="tab" aria-selected={method === "phone"} onClick={() => switchMethod("phone")} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${method === "phone" ? "bg-white text-brand shadow-sm" : "text-slate-500 hover:text-ink"}`}><Smartphone size={16} aria-hidden="true" /> Mobile OTP</button>
        <button type="button" role="tab" aria-selected={method === "email"} onClick={() => switchMethod("email")} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${method === "email" ? "bg-white text-brand shadow-sm" : "text-slate-500 hover:text-ink"}`}><Mail size={16} aria-hidden="true" /> Email</button>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {method === "phone" ? <>
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-ink">Mobile number</label>
            <div className="flex overflow-hidden rounded-xl border border-line bg-white focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10"><span aria-hidden="true" className="inline-flex items-center border-r border-line bg-slate-50 px-4 text-base font-semibold text-slate-600">+91</span><input autoComplete="tel-national" className="min-w-0 flex-1 bg-transparent px-4 py-3 text-ink outline-none placeholder:text-slate-400 disabled:bg-slate-50" disabled={isSubmitting} id="phone" inputMode="numeric" maxLength={10} name="phone" onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="98765 43210" required type="tel" value={phone} /></div>
          </div>
          {otpSent && <div>
            <label htmlFor="otp" className="mb-2 block text-sm font-semibold text-ink">One-time password</label>
            <input autoComplete="one-time-code" className={inputClass} disabled={isSubmitting} id="otp" inputMode="numeric" maxLength={6} name="otp" onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter 6-digit OTP" required type="text" value={otp} />
            <p className="mt-2 text-xs text-slate-500">The OTP was sent by SMS. It expires shortly.</p>
          </div>}
        </> : <>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">Email address</label>
            <input autoComplete="email" className={inputClass} disabled={isSubmitting} id="email" name="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-ink">Password</label>
            <input autoComplete="current-password" className={inputClass} disabled={isSubmitting} id="password" minLength={8} name="password" onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required type="password" value={password} />
          </div>
        </>}

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
          <input checked={rememberMe} className="size-4 rounded border-line accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2" disabled={isSubmitting} onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" />
          Remember me
        </label>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}

        <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft transition hover:bg-brandDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-75" disabled={isSubmitting} type="submit">
          {isSubmitting ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> {otpSent ? "Verifying..." : "Sending OTP..."}</> : method === "phone" ? otpSent ? "Verify OTP" : "Send OTP" : "Sign in"}
        </button>
      </form>

      {accountRole === "employer" && <p className="mt-3 text-center text-sm text-slate-600">Need an employer account? <Link className="font-semibold text-brand" href="/employer-registration">Become an Employer</Link></p>}
      {accountRole === "customer" && <p className="mt-2 text-center text-xs leading-5 text-slate-500">Email error preview: <span className="font-medium text-slate-700">error@medicineplatform.test</span>.</p>}
      <p className="mt-8 text-center text-sm text-slate-600">New to the platform? <Link className="font-semibold text-brand hover:text-brandDark focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" href="/">Explore the platform</Link></p>
    </div>
  );
}
