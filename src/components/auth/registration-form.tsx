"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, HeartPulse, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneInput } from "@/auth/service";
import type { RegistrationDetails } from "@/auth/types";
import { useHealthcareBooking } from "@/services/booking-context";

const inputClass = "box-border h-[50px] w-full min-w-0 rounded-xl border border-line bg-white px-4 py-0 text-base leading-normal text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:border-slate-400 disabled:bg-slate-200 disabled:text-slate-700 disabled:opacity-100 disabled:shadow-inner read-only:cursor-not-allowed read-only:border-slate-400 read-only:bg-slate-200 read-only:text-slate-700 read-only:opacity-100 read-only:shadow-inner";
const labelClass = "mb-1 block text-base font-semibold leading-6 text-ink sm:text-lg";
const lockedLabelClass = "mb-1 block text-base font-semibold leading-6 text-slate-600 sm:text-lg";

export function RegistrationForm({ adminBooking = false }: Readonly<{ adminBooking?: boolean }>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { registerUser, getRegistrationDetails, findPatientByPhone, updatePatientDetails, user, isReady } = useAuth();
  const { startEmployerPatientBooking } = useHealthcareBooking();
  const isEditing = searchParams.get("mode") === "edit";
  const isAdminEditing = searchParams.get("mode") === "admin-edit";
  const phone = isEditing ? user?.phone ?? "" : searchParams.get("phone") ?? "";
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [contactPhone, setContactPhone] = useState(phone);
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [weightKg, setWeightKg] = useState("");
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

  const loadPatientDetails = useCallback((details: RegistrationDetails) => {
    setName(details.name);
    setSurname(details.surname);
    setEmail(details.email);
    setContactPhone(details.phone);
    setGender(details.gender);
    setDateOfBirth(details.dateOfBirth);
    setHeightFeet(details.heightFeet);
    setHeightInches(details.heightInches);
    setWeightKg(details.weightKg);
    setMaritalStatus(details.maritalStatus);
    setAddress(details.address);
    setAddressLine2(details.addressLine2);
    setCity(details.city);
    setState(details.state);
    setPostalCode(details.postalCode);
    setEmergencyFirstName(details.emergencyFirstName);
    setEmergencyLastName(details.emergencyLastName);
    setEmergencyRelationship(details.emergencyRelationship);
    setEmergencyPhone(details.emergencyPhone);
    setTakingMedications(details.takingMedications);
    setHasAllergies(details.hasAllergies);
  }, []);

  useEffect(() => {
    if (adminBooking && isReady && user?.role !== "employer") {
      router.replace("/app");
      return;
    }
    if (isAdminEditing) {
      if (!isReady) return;
      if (user?.role !== "employer") {
        router.replace("/app");
        return;
      }
      const details = phone ? findPatientByPhone(phone) : null;
      if (!details) {
        router.replace("/app/account");
        return;
      }
      loadPatientDetails(details);
      return;
    }
    if (!isEditing || !isReady) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }
    if (user.role === "employer") {
      router.replace("/app");
      return;
    }
    const details = user.phone ? getRegistrationDetails(user.phone) : null;
    if (!details) {
      const nameParts = user.name.trim().split(/\s+/);
      setName(nameParts.slice(0, -1).join(" "));
      setSurname(nameParts.length > 1 ? nameParts[nameParts.length - 1] : "");
      setEmail(user.email);
      setContactPhone(user.phone ?? "");
      return;
    }
    loadPatientDetails(details);
  }, [adminBooking, findPatientByPhone, getRegistrationDetails, isAdminEditing, isEditing, isReady, loadPatientDetails, phone, router, user]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      router.replace(isAdminEditing ? "/app/account" : isEditing || adminBooking ? "/app" : "/");
      return;
    }
    const timeout = window.setTimeout(() => setCountdown((remaining) => remaining === null ? null : remaining - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [adminBooking, countdown, isAdminEditing, isEditing, router]);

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
    const normalizedPhone = isAdminEditing ? normalizePhoneInput(contactPhone) : contactPhone.trim();
    if (!normalizedPhone) {
      setError("Enter your contact number.");
      return;
    }
    if (isAdminEditing && !/^\+91[6-9]\d{9}$/.test(normalizedPhone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const details = {
        name: normalizedName, surname: surname.trim(), email: normalizedEmail, phone: normalizedPhone, gender, dateOfBirth,
        heightFeet, heightInches, weightKg, maritalStatus, address: address.trim(), addressLine2: addressLine2.trim(),
        city: city.trim(), state: state.trim(), postalCode: postalCode.trim(),
        emergencyFirstName: emergencyFirstName.trim(), emergencyLastName: emergencyLastName.trim(),
        emergencyRelationship: emergencyRelationship.trim(), emergencyPhone: emergencyPhone.trim(),
        takingMedications, hasAllergies
      };
      if (adminBooking) {
        if (!user || user.role !== "employer") {
          throw new Error("Only employer admins can book for a patient.");
        }
        startEmployerPatientBooking(details, { name: user.name, email: user.email, phone: user.phone });
        router.push("/lab-tests");
        return;
      } else if (isAdminEditing) {
        if (!user || user.role !== "employer") {
          throw new Error("Only employer admins can update patient details.");
        }
        updatePatientDetails(phone, details);
      } else {
        await registerUser(details, rememberMe);
      }
      setCountdown(10);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to complete registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if ((isEditing && isReady && user?.role === "employer") || ((adminBooking || isAdminEditing) && isReady && user?.role !== "employer")) return null;

  return (
    <div className="w-full">
      {countdown !== null && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-5" role="presentation">
        <section aria-labelledby="registration-success-title" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl" role="dialog">
          <p aria-live="polite" className="mb-5 text-sm font-semibold text-brand">{adminBooking || isAdminEditing ? "Returning to your workspace" : "Returning home"} in {countdown} second{countdown === 1 ? "" : "s"}</p>
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-mint text-brand"><ShieldCheck size={28} aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-ink" id="registration-success-title">{adminBooking ? "Patient Details Saved" : isAdminEditing ? "Patient Details Updated" : isEditing ? "Details Updated Successfully" : "Registration Successful"}</h2>
          <p className="mt-2 text-sm text-slate-600">{adminBooking ? "The patient details are ready for this booking." : isAdminEditing ? "The updated details are saved to the patient’s account." : isEditing ? "Your personal details have been saved." : "Your account is ready. Welcome to Medicine Platform."}</p>
          <button autoFocus className="mt-6 w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brandDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2" onClick={() => router.replace(isAdminEditing ? "/app/account" : isEditing || adminBooking ? "/app" : "/")} type="button">OK</button>
        </section>
      </div>}
      <Link href={isEditing || isAdminEditing ? "/app/account" : adminBooking ? "/app" : "/"} className="mb-6 flex w-fit items-center gap-2 rounded-lg py-1 text-sm font-semibold text-slate-600 transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
        <ArrowLeft size={18} aria-hidden="true" /> Back
      </Link>
      <Link href="/" className="mb-4 inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4" aria-label="Medicine Platform home">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand text-white shadow-soft"><HeartPulse size={22} strokeWidth={2.5} /></span>
        <span className="text-lg font-bold tracking-tight text-ink">Medicine Platform</span>
      </Link>
      <div className="mb-2 grid items-center gap-2 pb-2 sm:grid-cols-[minmax(260px,0.9fr)_1.1fr] sm:gap-6">
        <Image alt="Doctor portrait with teal and blue healthcare design" className="h-auto w-full max-w-sm object-contain sm:max-w-none" height={896} priority src="/images/new-patient-doctor.png" width={1744} />
        <div><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-brand"><ShieldCheck size={15} aria-hidden="true" /> {phone ? "Mobile verified" : "Patient details"}</div>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{adminBooking ? "Book For A Patient" : isAdminEditing ? "Edit Patient Details" : isEditing ? "Update Personal Details" : <>New Patient<br className="hidden sm:block" /> Enrolment</>}</h1>
          <p className="mt-1 leading-5 text-slate-600">{adminBooking ? "Enter the patient’s details below to save them to your workspace." : isAdminEditing ? "Update the patient’s saved information. All patient fields can be edited." : isEditing ? "Review and update your saved details below." : "Please fill in the form below."}</p>
        </div>
      </div>
      <form className="space-y-2" onSubmit={handleSubmit}>
          <div className="grid gap-x-5 gap-y-2 pt-1 sm:grid-cols-[minmax(180px,0.36fr)_1fr]">
          <label className={`${isEditing ? lockedLabelClass : labelClass} self-start pt-2`} htmlFor="registration-name">Name</label>
          <div className="grid gap-3 sm:grid-cols-2"><div><input autoComplete="name" className={inputClass} disabled={isEditing} id="registration-name" onChange={(event) => setName(event.target.value)} placeholder="Full Name" required value={name} /></div><div><input autoComplete="family-name" aria-label="Surname" className={inputClass} disabled={isEditing} onChange={(event) => setSurname(event.target.value)} placeholder="Surname" required value={surname} /></div></div>
          <label className={`${isEditing ? lockedLabelClass : labelClass} self-start pt-2`} htmlFor="registration-email">E-mail</label><div><input autoComplete="email" className={inputClass} disabled={isEditing} id="registration-email" onChange={(event) => setEmail(event.target.value)} placeholder="example: myname@example.com" required type="email" value={email} /></div>
          
        </div>
        <section className="grid items-center gap-x-4 gap-y-2 pt-1 sm:grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-x-5">
          <label className={`${labelClass} mb-0 whitespace-nowrap`} htmlFor="registration-gender">Gender</label>
          <div className="relative min-w-0">
            <select className={`${inputClass} appearance-none pr-12`} id="registration-gender" onChange={(event) => setGender(event.target.value)} value={gender}>
              <option value="">Please Select</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option>
            </select>
            <svg aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink" fill="none" viewBox="0 0 20 20"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" /></svg>
          </div>
          <label className={`${isEditing ? lockedLabelClass : labelClass} mb-0 whitespace-nowrap`} htmlFor="registration-dob">Date of Birth</label>
          <input className={inputClass} disabled={isEditing} id="registration-dob" onChange={(event) => setDateOfBirth(event.target.value)} type="date" value={dateOfBirth} />
        </section>
        <section className="grid gap-3 pt-1 sm:grid-cols-2">
          <div><label className={`${labelClass} mb-2`} htmlFor="registration-height-feet">Height</label><div className="grid grid-cols-2 gap-3">
            <div><input aria-label="Height in feet" className={inputClass} id="registration-height-feet" min="0" max="8" onChange={(event) => setHeightFeet(event.target.value)} placeholder="Ft" type="number" value={heightFeet} /></div>
            <div><input aria-label="Height in inches" className={inputClass} id="registration-height-inches" min="0" max="11" onChange={(event) => setHeightInches(event.target.value)} placeholder="Inches" type="number" value={heightInches} /></div>
          </div></div>
          <div><label className={`${labelClass} mb-2`} htmlFor="registration-weight">Weight (kg)</label><input className={inputClass} id="registration-weight" min="1" step="0.1" onChange={(event) => setWeightKg(event.target.value)} placeholder="Weight in kilograms" type="number" value={weightKg} /></div>
        </section>
        <section className="grid gap-3 pt-1 sm:grid-cols-2"><div><label className={`${isEditing ? lockedLabelClass : labelClass} mb-2`} htmlFor="registration-phone">Contact Number</label><input className={inputClass} disabled={isEditing} id="registration-phone" onChange={(event) => setContactPhone(event.target.value)} placeholder="Contact Number" readOnly={Boolean(phone) && !isEditing && !isAdminEditing} required type="tel" value={contactPhone} /></div><div><label className={`${labelClass} mb-2`} htmlFor="registration-marital">Marital Status</label><select className={inputClass} id="registration-marital" onChange={(event) => setMaritalStatus(event.target.value)} value={maritalStatus}><option value="">Please Select</option><option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option><option>Prefer not to say</option></select></div></section>
        <section className="space-y-1 pt-1"><div className="grid gap-x-5 gap-y-2 sm:grid-cols-[minmax(180px,0.36fr)_1fr]"><label className={`${labelClass} self-start pt-2`} htmlFor="registration-address">Address</label><div className="space-y-1"><input autoComplete="address-line1" className={inputClass} id="registration-address" onChange={(event) => setAddress(event.target.value)} placeholder="Street Address" value={address} /><input autoComplete="address-line2" className={inputClass} aria-label="Street Address Line 2" onChange={(event) => setAddressLine2(event.target.value)} placeholder="Street Address Line 2" value={addressLine2} /><div className="grid gap-3 sm:grid-cols-2"><input autoComplete="address-level2" className={inputClass} aria-label="City" onChange={(event) => setCity(event.target.value)} placeholder="City" value={city} /><input autoComplete="address-level1" className={inputClass} aria-label="State / Province" onChange={(event) => setState(event.target.value)} placeholder="State / Province" value={state} /></div><input autoComplete="postal-code" className={inputClass} aria-label="Postal / Zip Code" onChange={(event) => setPostalCode(event.target.value)} placeholder="Postal / Zip Code" value={postalCode} /></div></div></section>
        <section className="space-y-1 pt-1"><h2 className="text-xl font-bold text-ink">In Case of Emergency</h2><div className="grid gap-x-5 gap-y-2 sm:grid-cols-[minmax(180px,0.36fr)_1fr]"><label className={`${labelClass} self-start pt-2`}>Emergency Contact</label><div className="grid gap-3 sm:grid-cols-2"><input className={inputClass} aria-label="Emergency Contact First Name" onChange={(event) => setEmergencyFirstName(event.target.value)} placeholder="First Name" value={emergencyFirstName} /><input className={inputClass} aria-label="Emergency Contact Last Name" onChange={(event) => setEmergencyLastName(event.target.value)} placeholder="Last Name" value={emergencyLastName} /></div><label className={`${labelClass} self-start pt-2`} htmlFor="emergency-relationship">Relationship</label><input className={inputClass} id="emergency-relationship" onChange={(event) => setEmergencyRelationship(event.target.value)} placeholder="Relationship" value={emergencyRelationship} /><label className={`${labelClass} self-start pt-2`} htmlFor="emergency-phone">Contact Number</label><input className={inputClass} id="emergency-phone" onChange={(event) => setEmergencyPhone(event.target.value)} placeholder="(000) 000-0000" type="tel" value={emergencyPhone} /></div>
          {[{label:"Taking any medications, currently?", value:takingMedications, change:setTakingMedications, id:"medications"},{label:"Do you have any allergies?", value:hasAllergies, change:setHasAllergies, id:"allergies"}].map((question) => <fieldset key={question.id} className="grid gap-3 sm:grid-cols-[minmax(180px,0.55fr)_1fr]"><legend className={`${labelClass} sm:float-left`}>{question.label}</legend><div className="flex gap-6">{["Yes","No"].map((answer) => <label key={answer} className="inline-flex items-center gap-2 text-sm text-slate-700"><input checked={question.value === answer} className="size-4 accent-brand" name={question.id} onChange={() => question.change(answer)} type="radio" value={answer} />{answer}</label>)}</div></fieldset>)}
        </section>
        <div className="pt-3">{!isEditing && !isAdminEditing && <label className="mb-3 inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-600"><input checked={rememberMe} className="size-4 accent-brand" onChange={(event) => setRememberMe(event.target.checked)} type="checkbox" /> Remember me</label>}
        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
        <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft transition hover:bg-brandDark disabled:cursor-wait disabled:opacity-75" disabled={isSubmitting} type="submit">{isSubmitting ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Submitting...</> : adminBooking ? "Select Tests For Booking" : isAdminEditing ? "Save Patient Details" : "Submit Form"}</button></div>
      </form>
      {!isEditing && isReady && !user && <p className="mt-4 text-center text-sm text-slate-600">Already registered? <Link className="font-semibold text-brand" href="/sign-in">Sign in</Link></p>}
    </div>
  );
}




