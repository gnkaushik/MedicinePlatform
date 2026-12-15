"use client";

import { useEffect, useState, type FormEvent } from "react";
import { HeartPulse, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/auth/auth-context";

const inputClass = "w-full rounded-xl border border-line bg-white px-4 py-3 text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50";
const labelClass = "mb-2 block text-sm font-semibold text-ink";

export function RegistrationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { registerUser } = useAuth();
  const phone = searchParams.get("phone") ?? "";
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [contactPhone, setContactPhone] = useState(phone);
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [weightPounds, setWeightPounds] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [address, setAddress] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [emergencyFirstName, setEmergencyFirstName] = useState("");
  const [emergencyLastName, setEmergencyLastName] = useState("");
  const [emergencyRelationship, setEmergencyRelationship] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [takingMedications, setTakingMedications] = useState("");
  const [hasAllergies, setHasAllergies] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      router.replace("/");
      return;
    }
    const timeout = window.setTimeout(() => setCountdown((remaining) => remaining === null ? null : remaining - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [countdown, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const normalizedName = [name.trim(), surname.trim()].filter(Boolean).join(" ");
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedName.length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    const normalizedPhone = contactPhone.trim();
    if (!normalizedPhone) {
      setError("Enter your contact number.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({
        name: normalizedName, email: normalizedEmail, phone: normalizedPhone, gender, dateOfBirth,
        heightInches, weightPounds, maritalStatus, address: address.trim(), addressLine2: addressLine2.trim(),
        city: city.trim(), state: state.trim(), postalCode: postalCode.trim(),
        emergencyFirstName: emergencyFirstName.trim(), emergencyLastName: emergencyLastName.trim(),
        emergencyRelationship: emergencyRelationship.trim(), emergencyPhone: emergencyPhone.trim(),
        takingMedications, hasAllergies
      }, rememberMe);
      setCountdown(10);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to complete registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      {countdown !== null && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-5" role="presentation">
        <section aria-labelledby="registration-success-title" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl" role="dialog">
          <p aria-live="polite" className="mb-5 text-sm font-semibold text-brand">Returning home in {countdown} second{countdown === 1 ? "" : "s"}</p>
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-mint text-brand"><ShieldCheck size={28} aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-ink" id="registration-success-title">Registration Successful</h2>
          <p className="mt-2 text-sm text-slate-600">Your account is ready. Welcome to Medicine Platform.</p>
          <button autoFocus className="mt-6 w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brandDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2" onClick={() => router.replace("/")} type="button">OK</button>
        </section>
      </div>}
      <Link href="/" className="mb-8 inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4" aria-label="Medicine Platform home">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white shadow-soft"><HeartPulse size={22} strokeWidth={2.5} /></span>
        <span className="text-lg font-bold tracking-tight text-ink">Medicine Platform</span>
      </Link>
      <div className="mb-5 grid items-center gap-3 border-b border-line pb-5 sm:grid-cols-[minmax(260px,0.9fr)_1.1fr] sm:gap-8">
        <Image alt="Doctor portrait with teal and blue healthcare design" className="h-auto w-full max-w-sm object-contain sm:max-w-none" height={896} priority src="/images/new-patient-doctor.png" width={1744} />
        <div><div className="mb-3 inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-brand"><ShieldCheck size={15} aria-hidden="true" /> {phone ? "Mobile verified" : "Patient details"}</div>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">New Patient<br className="hidden sm:block" /> Enrolment</h1>
          <p className="mt-2 leading-6 text-slate-600">Please fill in the form below.</p>
        </div>
      </div>
      <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-[minmax(140px,0.35fr)_1fr] sm:gap-x-6 sm:gap-y-4">
          <label className={labelClass}>Name</label>
          <div className="grid gap-3 sm:grid-cols-2"><div><input autoComplete="name" className={inputClass} id="registration-name" onChange={(event) => setName(event.target.value)} placeholder="Full Name" required value={name} /><span className="mt-2 block text-xs text-slate-500">Full Name</span></div><div><input autoComplete="family-name" aria-label="Surname" className={inputClass} onChange={(event) => setSurname(event.target.value)} placeholder="Surname" required value={surname} /><span className="mt-2 block text-xs text-slate-500">Surname</span></div></div>
          <label className={labelClass} htmlFor="registration-email">E-mail</label><div><input autoComplete="email" className={inputClass} id="registration-email" onChange={(event) => setEmail(event.target.value)} placeholder="ex: myname@example.com" required type="email" value={email} /><span className="mt-2 block text-xs text-slate-500">example@example.com</span></div>
          
        </div>
        <section className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2 sm:gap-6"><div className="space-y-2"><label className={labelClass} htmlFor="registration-gender">Gender</label><select className={inputClass} id="registration-gender" onChange={(event) => setGender(event.target.value)} required value={gender}><option value="">Please Select</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></select></div><div className="space-y-2"><label className={labelClass} htmlFor="registration-dob">Date of Birth</label><input className={inputClass} id="registration-dob" onChange={(event) => setDateOfBirth(event.target.value)} required type="date" value={dateOfBirth} /></div></section>
        <section className="space-y-4 border-t border-line pt-4"><div className="grid gap-4 sm:grid-cols-[minmax(180px,0.55fr)_1fr]"><label className={labelClass} htmlFor="registration-height">Height (inches)</label><input className={inputClass} id="registration-height" min="1" onChange={(event) => setHeightInches(event.target.value)} required type="number" value={heightInches} /><label className={labelClass} htmlFor="registration-weight">Weight (pounds)</label><input className={inputClass} id="registration-weight" min="1" onChange={(event) => setWeightPounds(event.target.value)} required type="number" value={weightPounds} /><label className={labelClass} htmlFor="registration-phone">Contact Number</label><input className={phone ? `${inputClass} bg-slate-50` : inputClass} id="registration-phone" onChange={(event) => setContactPhone(event.target.value)} readOnly={Boolean(phone)} required type="tel" value={contactPhone} /><label className={labelClass} htmlFor="registration-marital">Marital Status</label><select className={inputClass} id="registration-marital" onChange={(event) => setMaritalStatus(event.target.value)} required value={maritalStatus}><option value="">Marital Status</option><option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option><option>Prefer not to say</option></select><label className={labelClass} htmlFor="registration-address">Address</label><div className="space-y-4"><div><input autoComplete="address-line1" className={inputClass} id="registration-address" onChange={(event) => setAddress(event.target.value)} required value={address} /><span className="mt-2 block text-xs text-slate-500">Street Address</span></div><div><input autoComplete="address-line2" className={inputClass} aria-label="Street Address Line 2" onChange={(event) => setAddressLine2(event.target.value)} value={addressLine2} /><span className="mt-2 block text-xs text-slate-500">Street Address Line 2</span></div><div className="grid gap-3 sm:grid-cols-2"><div><input autoComplete="address-level2" className={inputClass} aria-label="City" onChange={(event) => setCity(event.target.value)} required value={city} /><span className="mt-2 block text-xs text-slate-500">City</span></div><div><input autoComplete="address-level1" className={inputClass} aria-label="State / Province" onChange={(event) => setState(event.target.value)} required value={state} /><span className="mt-2 block text-xs text-slate-500">State / Province</span></div></div><div><input autoComplete="postal-code" className={inputClass} aria-label="Postal / Zip Code" onChange={(event) => setPostalCode(event.target.value)} required value={postalCode} /><span className="mt-2 block text-xs text-slate-500">Postal / Zip Code</span></div></div></div></section>
        <section className="space-y-4 border-t border-line pt-4"><h2 className="text-xl font-bold text-ink">In Case of Emergency</h2><div className="grid gap-4 sm:grid-cols-[minmax(180px,0.55fr)_1fr]"><label className={labelClass}>Emergency Contact</label><div className="grid gap-3 sm:grid-cols-2"><div><input className={inputClass} aria-label="Emergency Contact First Name" onChange={(event) => setEmergencyFirstName(event.target.value)} required value={emergencyFirstName} /><span className="mt-2 block text-xs text-slate-500">First Name</span></div><div><input className={inputClass} aria-label="Emergency Contact Last Name" onChange={(event) => setEmergencyLastName(event.target.value)} required value={emergencyLastName} /><span className="mt-2 block text-xs text-slate-500">Last Name</span></div></div><label className={labelClass} htmlFor="emergency-relationship">Relationship</label><input className={inputClass} id="emergency-relationship" onChange={(event) => setEmergencyRelationship(event.target.value)} required value={emergencyRelationship} /><label className={labelClass} htmlFor="emergency-phone">Contact Number</label><input className={inputClass} id="emergency-phone" onChange={(event) => setEmergencyPhone(event.target.value)} placeholder="(000) 000-0000" required type="tel" value={emergencyPhone} /></div>
          {[{label:"Taking any medications, currently?", value:takingMedications, change:setTakingMedications, id:"medications"},{label:"Do you have any allergies?", value:hasAllergies, change:setHasAllergies, id:"allergies"}].map((question) => <fieldset key={question.id} className="grid gap-3 sm:grid-cols-[minmax(180px,0.55fr)_1fr]"><legend className={`${labelClass} sm:float-left`}>{question.label}</legend><div className="flex gap-6">{["Yes","No"].map((answer) => <label key={answer} className="inline-flex items-center gap-2 text-sm text-slate-700"><input checked={question.value === answer} className="size-4 accent-brand" name={question.id} onChange={() => question.change(answer)} required type="radio" value={answer} />{answer}</label>)}</div></fieldset>)}
        </section>
        <div className="border-t border-line pt-6"><label className="mb-5 inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600"><input checked={rememberMe} className="size-4 accent-brand" onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" /> Remember me</label>
        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
        <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft transition hover:bg-brandDark disabled:cursor-wait disabled:opacity-75" disabled={isSubmitting} type="submit">{isSubmitting ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Submitting...</> : "Submit Form"}</button></div>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600">Already registered? <Link className="font-semibold text-brand" href="/sign-in">Sign in</Link></p>
    </div>
  );
}
