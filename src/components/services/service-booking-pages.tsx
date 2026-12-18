"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Clock3, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatServiceDate, mockLabTests } from "@/data/healthcare-services";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneInput, requestPhoneOtp, signInWithPhoneOtp } from "@/auth/service";
import { useHealthcareBooking } from "@/services/booking-context";
import { BookingSteps, FormField, inputClass, MissingSelection, ServiceCard, ServicePageHeading, ServiceRouteFrame, StatusNote } from "@/components/services/service-ui";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const stages = ["Your details", "Review", "Confirmation"];
const dateLabel = (value: string) => formatServiceDate(value);

export function LabBookingDetailsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { labBooking, updateLabBooking } = useHealthcareBooking();
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEmployerBooking = user?.role === "employer";

  useEffect(() => {
    if (!user) return;
    if (isEmployerBooking) {
      if (labBooking.initiatedByEmployer && labBooking.employerName === user.name && labBooking.employerEmail === user.email && labBooking.employerPhone === (user.phone ?? "")) return;
      updateLabBooking({ initiatedByEmployer: true, employerName: user.name, employerEmail: user.email, employerPhone: user.phone ?? "" });
    } else {
      updateLabBooking({ patientName: labBooking.patientName || user.name, email: labBooking.email || user.email, phone: labBooking.phone || user.phone || "" });
    }
  }, [user, isEmployerBooking, labBooking.patientName, labBooking.email, labBooking.phone, labBooking.initiatedByEmployer, labBooking.employerName, labBooking.employerEmail, labBooking.employerPhone, updateLabBooking]);

  const test = mockLabTests.find((entry) => entry.id === labBooking.testId);
  if (!test || !labBooking.date || !labBooking.time) return <ServiceRouteFrame><MissingSelection title="Choose your lab test time first" description="Select a test, collection method, date, and time before adding your details." href="/lab-tests" linkText="Choose a lab test" /></ServiceRouteFrame>;

  async function verifyPatient() {
    const normalizedPhone = normalizePhoneInput(labBooking.phone);
    if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) { setError("Enter a valid 10-digit Indian patient mobile number."); return; }
    setError(null); setIsVerifying(true);
    try {
      if (!otpSent) { await requestPhoneOtp(normalizedPhone); setOtpSent(true); return; }
      if (!/^\d{6}$/.test(otp)) { setError("Enter the 6-digit OTP sent to the patient."); return; }
      await signInWithPhoneOtp(normalizedPhone, otp);
      updateLabBooking({ phone: normalizedPhone, patientPhoneVerified: true });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to verify the patient mobile number."); }
    finally { setIsVerifying(false); }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null);
    if (isEmployerBooking && !labBooking.patientPhoneVerified) { setError("Verify the patient's mobile number before continuing."); return; }
    router.push("/lab-tests/booking/review");
  }

  return <ServiceRouteFrame><BookingSteps labels={stages} active={0} /><Link href={`/lab-tests/${test.id}`} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft size={16} aria-hidden="true" />Edit date or time</Link><ServicePageHeading eyebrow="Lab test · step 1 of 3" title="Who is the collection for?" description={isEmployerBooking ? "Add the patient details and verify their mobile number before booking." : "Add the contact and collection address details."} /><form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"><ServiceCard><h2 className="text-lg font-bold text-ink">Patient details</h2>{isEmployerBooking && <p className="mt-2 rounded-xl bg-mint px-4 py-3 text-sm text-brand">You are booking as an employer admin. Billing and the transaction reference will be shared with you and the patient.</p>}<div className="mt-5 grid gap-4 sm:grid-cols-2"><FormField label="Patient name"><input required value={labBooking.patientName} onChange={(e) => updateLabBooking({ patientName: e.target.value })} className={inputClass} /></FormField><FormField label="Email address (optional)"><input type="email" value={labBooking.email} onChange={(e) => updateLabBooking({ email: e.target.value })} className={inputClass} /></FormField><FormField label="Patient mobile number"><input required type="tel" value={labBooking.phone} onChange={(e) => updateLabBooking({ phone: e.target.value, patientPhoneVerified: false })} className={inputClass} /></FormField><FormField label="Address"><input required value={labBooking.address} onChange={(e) => updateLabBooking({ address: e.target.value })} className={inputClass} /></FormField><FormField label="City"><input required value={labBooking.city} onChange={(e) => updateLabBooking({ city: e.target.value })} className={inputClass} /></FormField><FormField label="Postal code"><input required value={labBooking.postalCode} onChange={(e) => updateLabBooking({ postalCode: e.target.value })} className={inputClass} /></FormField></div>{isEmployerBooking && <div className="mt-5 rounded-2xl border border-line bg-slate-50 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-ink">Patient mobile verification</p><p className="mt-1 text-xs text-slate-600">{labBooking.patientPhoneVerified ? "Patient mobile number verified." : otpSent ? "Enter the OTP sent to the patient." : "Send an OTP to the patient mobile number."}</p></div>{labBooking.patientPhoneVerified && <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-brand">Verified</span>}</div>{otpSent && !labBooking.patientPhoneVerified && <input aria-label="Patient OTP" className={`${inputClass} mt-3`} inputMode="numeric" maxLength={6} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter 6-digit OTP" value={otp} />}{!labBooking.patientPhoneVerified && <button type="button" onClick={verifyPatient} disabled={isVerifying} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-brand px-4 py-2.5 text-sm font-bold text-brand disabled:opacity-60">{isVerifying ? "Verifying..." : otpSent ? "Verify patient OTP" : "Send patient OTP"}</button>}</div>}{error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}<button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white">Review booking <ArrowRight size={16} aria-hidden="true" /></button></ServiceCard><ServiceCard><h2 className="font-bold text-ink">Collection</h2><p className="mt-3 text-sm text-slate-600">{test.name}</p><p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} className="text-brand" />{dateLabel(labBooking.date)}</p><p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Clock3 size={16} className="text-brand" />{labBooking.time}</p></ServiceCard></form></ServiceRouteFrame>;
}

export function LabBookingReviewPage() {
  const router = useRouter();
  const { labBooking, confirmLabBooking } = useHealthcareBooking();
  const [error, setError] = useState<string | null>(null);
  const test = mockLabTests.find((entry) => entry.id === labBooking.testId);

  if (!test || !labBooking.date || !labBooking.time || !labBooking.patientName || !labBooking.phone || !labBooking.address || !labBooking.city || !labBooking.postalCode || (labBooking.initiatedByEmployer && !labBooking.patientPhoneVerified)) {
    return <ServiceRouteFrame><MissingSelection title="Lab booking details are incomplete" description="Complete the collection details and patient mobile verification before reviewing." href="/lab-tests" linkText="Start a lab booking" /></ServiceRouteFrame>;
  }

  function confirm() {
    setError(null);
    try {
      const booking = confirmLabBooking();
      if (!booking) {
        setError("Complete all booking details before confirming.");
        return;
      }
      router.push("/lab-tests/booking/confirmation");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the booking. Please try again.");
    }
  }

  return <ServiceRouteFrame>
    <BookingSteps labels={stages} active={1} />
    <Link href="/lab-tests/booking/details" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand"><ArrowLeft size={16} aria-hidden="true" />Edit details</Link>
    <ServicePageHeading eyebrow="Lab test · step 2 of 3" title="Review your booking" description="Check the collection and contact details before confirming." />
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <ServiceCard>
        <h2 className="flex items-center gap-2 text-lg font-bold text-ink"><FlaskConical size={19} className="text-brand" />{test.name}</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div><dt className="text-slate-500">Collection</dt><dd className="font-semibold text-ink">{labBooking.collectionMethod === "home" ? "Home collection" : "Collection center"}</dd></div>
          <div><dt className="text-slate-500">Date and time</dt><dd className="font-semibold text-ink">{dateLabel(labBooking.date)} · {labBooking.time}</dd></div>
          <div><dt className="text-slate-500">Patient</dt><dd className="font-semibold text-ink">{labBooking.patientName} · {labBooking.phone}</dd></div>
          <div><dt className="text-slate-500">Patient email</dt><dd className="font-semibold text-ink">{labBooking.email || "Not provided"}</dd></div>
          <div><dt className="text-slate-500">Address</dt><dd className="font-semibold text-ink">{labBooking.address}, {labBooking.city} - {labBooking.postalCode}</dd></div>
          {labBooking.initiatedByEmployer && <div><dt className="text-slate-500">Employer billing contact</dt><dd className="font-semibold text-ink">{labBooking.employerName} · {labBooking.employerEmail || labBooking.employerPhone}</dd></div>}
        </dl>
      </ServiceCard>
      <aside className="h-fit rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <p className="text-sm text-slate-500">Sample price</p>
        <p className="mt-1 text-2xl font-bold text-ink">{money.format(test.price)}</p>
        {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
        <button onClick={confirm} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white">Confirm booking <Check size={16} /></button>
      </aside>
    </div>
  </ServiceRouteFrame>;
}

export function LabBookingConfirmationPage() { const { labConfirmation } = useHealthcareBooking(); const test = labConfirmation ? mockLabTests.find((entry) => entry.id === labConfirmation.testId) : null; if (!labConfirmation || !test) return <ServiceRouteFrame><MissingSelection title="No lab booking to show" description="Confirmed bookings are kept temporarily in this session." href="/lab-tests" linkText="Browse lab tests" /></ServiceRouteFrame>; return <ServiceRouteFrame><BookingSteps labels={stages} active={2} /><div className="mx-auto max-w-2xl"><span className="grid size-16 place-items-center rounded-3xl bg-mint text-brand"><CheckCircle2 size={32} /></span><p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-brand">Lab booking confirmed</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Your collection is reserved.</h1><ServiceCard className="mt-7"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Transaction number</p><p className="mt-2 text-2xl font-bold text-ink">{labConfirmation.id}</p><p className="mt-4 font-semibold text-ink">{test.name}</p><p className="mt-2 text-sm text-slate-600">{dateLabel(labConfirmation.date)} · {labConfirmation.time}</p><div className="mt-5 border-t border-line pt-4 text-sm"><p className="font-bold text-ink">Billing details shared with</p><p className="mt-2 text-slate-600">Patient: {labConfirmation.email || labConfirmation.phone}</p>{labConfirmation.initiatedByEmployer && <p className="mt-1 text-slate-600">Employer: {labConfirmation.employerEmail || labConfirmation.employerPhone}</p>}</div></ServiceCard><StatusNote>{labConfirmation.initiatedByEmployer ? "The transaction number and billing details are shared with both the patient and the employer who placed the booking." : "This is a sample booking confirmation. No laboratory connection or payment was made."}</StatusNote></div></ServiceRouteFrame>; }
