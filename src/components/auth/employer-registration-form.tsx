"use client";

import { useEffect, useState, type FormEvent } from "react";
import { HeartPulse, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneInput } from "@/auth/service";

const inputClass = "box-border h-[50px] w-full rounded-xl border border-line bg-white px-4 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:border-slate-400 disabled:bg-slate-200 disabled:text-slate-700 disabled:opacity-100 disabled:shadow-inner";
const labelClass = "mb-1 block text-sm font-semibold text-ink sm:text-base";
const lockedLabelClass = "mb-1 block text-sm font-semibold text-slate-600 sm:text-base";

export function EmployerRegistrationForm({ isEditing = false }: { isEditing?: boolean }) {
  const router = useRouter();
  const { user, isReady, registerEmployer, getEmployerProfileDetails, updateEmployerProfile } = useAuth();
  const [values, setValues] = useState({ name: "", surname: "", email: "", phone: "", password: "", confirmPassword: "", businessName: "", businessType: "", address: "", addressLine2: "", addressLine3: "", city: "", state: "", postalCode: "", aadhaar: "", pan: "", drivingLicence: "" });
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProfileLoaded, setIsProfileLoaded] = useState(!isEditing);
  const [error, setError] = useState<string | null>(null);
  const update = (field: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues((current) => ({ ...current, [field]: event.target.value }));

  useEffect(() => {
    if (!isEditing || !isReady) return;
    if (user?.role !== "employer") {
      router.replace("/app");
      return;
    }

    const savedProfile = getEmployerProfileDetails(user.email);
    const nameParts = user.name.trim().split(/\s+/);
    setValues((current) => ({
      ...current,
      ...savedProfile,
      name: savedProfile?.name ?? nameParts[0] ?? "",
      surname: savedProfile?.surname ?? nameParts.slice(1).join(" "),
      email: user.email,
      phone: user.phone ?? savedProfile?.phone ?? "",
      password: "",
      confirmPassword: ""
    }));
    setIsProfileLoaded(true);
  }, [getEmployerProfileDetails, isEditing, isReady, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!isEditing && values.password.length < 8) return setError("Password must be at least 8 characters.");
    if (!isEditing && values.password !== values.confirmPassword) return setError("Passwords do not match.");
    if (!/^\S+@\S+\.\S+$/.test(values.email)) return setError("Enter a valid email address.");
    if (!/^\+91[6-9]\d{9}$/.test(normalizePhoneInput(values.phone))) return setError("Enter a valid 10-digit Indian mobile number.");
    setIsSubmitting(true);
    try {
      if (isEditing) {
        updateEmployerProfile(values);
        router.replace("/app/account");
      } else {
        await registerEmployer({ ...values, email: values.email.trim().toLowerCase(), phone: normalizePhoneInput(values.phone) }, rememberMe);
        router.replace("/app");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : `Unable to ${isEditing ? "update employer details" : "complete employer registration"}.`);
    } finally { setIsSubmitting(false); }
  }

  const field = (label: string, key: keyof typeof values, type = "text", required = true) => {
    const disabled = isEditing && (key === "name" || key === "surname" || key === "email" || key === "phone" || key === "aadhaar" || key === "pan" || key === "drivingLicence");
    return <div><label className={disabled ? lockedLabelClass : labelClass} htmlFor={`employer-${key}`}>{label}{required ? " *" : ""}</label><input className={inputClass} disabled={disabled} id={`employer-${key}`} onChange={update(key)} required={required} type={type} value={values[key]} /></div>;
  };

  return <div className="w-full">
    <Link href={isEditing ? "/app/account" : "/"} className="mb-6 inline-flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-brand text-white"><HeartPulse size={22} /></span><span className="text-lg font-bold tracking-tight text-ink">Medicine Platform</span></Link>
    <div className="mb-7"><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-brand"><ShieldCheck size={15} /> Employer verification</div><h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{isEditing ? "Edit Employer Details" : "Become an Employer"}</h1><p className="mt-2 max-w-2xl leading-6 text-slate-600">{isEditing ? "Update your business and verification details. Account identity details cannot be changed." : "Create an employer admin account to offer healthcare services on the platform."}</p></div>
    <form className="space-y-6" onSubmit={handleSubmit}>
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 sm:p-6"><h2 className="sm:col-span-2 text-xl font-bold text-ink">Account details</h2>{field("First name", "name")}{field("Last name", "surname")}{field("Email address", "email", "email")}{field("Contact number", "phone", "tel")}{!isEditing && <>{field("Password", "password", "password")}{field("Confirm password", "confirmPassword", "password")}</>}</section>
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 sm:p-6"><h2 className="sm:col-span-2 text-xl font-bold text-ink">Business details</h2>{field("Business / organization name", "businessName")}{<div><label className={labelClass} htmlFor="employer-businessType">Business type *</label><select className={inputClass} id="employer-businessType" onChange={update("businessType")} required value={values.businessType}><option value="">Please select</option><option>Pharmacy</option><option>Diagnostic laboratory</option><option>Hospital / clinic</option><option>Healthcare professional</option><option>Other</option></select></div>}{field("Street address", "address")} {field("Address line 2", "addressLine2", "text", false)}{field("Address line 3", "addressLine3", "text", false)}{field("City", "city")}{field("State / Province", "state")}{field("Postal / Zip code", "postalCode")}</section>
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-3 sm:p-6"><div className="sm:col-span-3"><h2 className="text-xl font-bold text-ink">Identity verification</h2><p className="mt-1 text-sm text-slate-600">Aadhaar and PAN are required for employer verification.</p></div>{field("Aadhaar number", "aadhaar", "text")}{field("PAN number", "pan")}{field("Driving licence number", "drivingLicence", "text", false)}</section>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
      {!isEditing && <label className="inline-flex items-center gap-2.5 text-sm text-slate-600"><input checked={rememberMe} className="size-4 accent-brand" onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" /> Remember me</label>}
      <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-brandDark disabled:opacity-75" disabled={isSubmitting || !isProfileLoaded} type="submit">{isSubmitting ? <><LoaderCircle size={18} className="animate-spin" /> {isEditing ? "Saving details..." : "Creating account..."}</> : isEditing ? "Save Changes" : "Create employer account"}</button>
    </form>
    {!isEditing && <p className="mt-5 text-center text-sm text-slate-600">Already have an employer account? <Link className="font-semibold text-brand" href="/sign-in?role=employer">Sign in</Link></p>}
  </div>;
}
