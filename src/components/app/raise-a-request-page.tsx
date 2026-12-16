"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ClipboardCheck, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneInput } from "@/auth/service";
import type { RegistrationDetails } from "@/auth/types";

type RequestField = "name" | "surname" | "email" | "phone" | "dateOfBirth" | "aadhaar" | "pan" | "drivingLicence";
type RequestFieldDefinition = { key: RequestField; label: string; inputType: string };
type RequestChange = {
  field: RequestField;
  label: string;
  currentValue: string;
  requestedValue: string;
};
type SavedChangeRequest = {
  id: string;
  userId: string;
  role: "customer" | "employer";
  createdAt: string;
  status: "pending";
  changes: RequestChange[];
};

const REQUESTS_KEY = "medicine-platform-profile-change-requests";
const inputClass = "box-border h-[50px] w-full min-w-0 rounded-xl border border-line bg-white px-4 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:border-slate-400 disabled:bg-slate-200 disabled:text-slate-700 disabled:opacity-100 disabled:shadow-inner";
const labelClass = "mb-1 block text-sm font-semibold text-ink";
const lockedLabelClass = "mb-1 block text-sm font-semibold text-slate-600";

const initialRequestedValues: Record<RequestField, string> = {
  name: "",
  surname: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  aadhaar: "",
  pan: "",
  drivingLicence: ""
};

export function RaiseARequestPage() {
  const router = useRouter();
  const { user, isReady, getRegistrationDetails, getEmployerProfileDetails } = useAuth();
  const [patientDetails, setPatientDetails] = useState<RegistrationDetails | null>(null);
  const [employerDetails, setEmployerDetails] = useState<ReturnType<typeof getEmployerProfileDetails>>(null);
  const [isProfileLoaded, setIsProfileLoaded] = useState(false);
  const [requestedValues, setRequestedValues] = useState(initialRequestedValues);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    if (!user) {
      router.replace("/app");
      return;
    }

    if (user.role === "employer") {
      setEmployerDetails(getEmployerProfileDetails(user.email));
      setPatientDetails(null);
    } else {
      setPatientDetails(user.phone ? getRegistrationDetails(user.phone) : null);
      setEmployerDetails(null);
    }
    setIsProfileLoaded(true);
  }, [getEmployerProfileDetails, getRegistrationDetails, isReady, router, user]);

  if (!isReady || !user || !isProfileLoaded) return null;
  const accountUser = user;
  const isEmployer = accountUser.role === "employer";
  const nameParts = accountUser.name.trim().split(/\s+/);

  const currentValues: Record<RequestField, string> = {
    name: employerDetails?.name ?? patientDetails?.name ?? (nameParts.slice(0, -1).join(" ") || nameParts[0] || ""),
    surname: employerDetails?.surname ?? patientDetails?.surname ?? (nameParts.length > 1 ? nameParts[nameParts.length - 1] : ""),
    email: employerDetails?.email || patientDetails?.email || accountUser.email || "",
    phone: employerDetails?.phone || patientDetails?.phone || accountUser.phone || "",
    dateOfBirth: patientDetails?.dateOfBirth || "",
    aadhaar: employerDetails?.aadhaar || "",
    pan: employerDetails?.pan || "",
    drivingLicence: employerDetails?.drivingLicence || ""
  };
  const nameFieldGroups: RequestFieldDefinition[][] = [
    [{ key: "name", label: "First name", inputType: "text" }],
    [{ key: "surname", label: "Surname", inputType: "text" }]
  ];
  const fieldGroups: RequestFieldDefinition[][] = isEmployer
    ? [
    ...nameFieldGroups,
    [{ key: "email", label: "Email address", inputType: "email" }],
    [{ key: "phone", label: "Contact number", inputType: "tel" }],
    [{ key: "aadhaar", label: "Aadhaar number", inputType: "text" }],
    [{ key: "pan", label: "PAN number", inputType: "text" }],
    [{ key: "drivingLicence", label: "Driving licence number", inputType: "text" }]
    ]
    : [
    ...nameFieldGroups,
    [{ key: "email", label: "Email address", inputType: "email" }],
    [{ key: "phone", label: "Mobile number", inputType: "tel" }],
    [{ key: "dateOfBirth", label: "Date of birth", inputType: "date" }]
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitted(false);

    const changes: RequestChange[] = fieldGroups.flatMap((group) => group.flatMap(({ key, label }) => {
      const enteredValue = requestedValues[key].trim();
      if (!enteredValue) return [];

      const requestedValue = key === "phone"
        ? normalizePhoneInput(enteredValue)
        : key === "email" ? enteredValue.toLowerCase() : enteredValue;
      const currentValue = key === "phone"
        ? normalizePhoneInput(currentValues[key])
        : key === "email" ? currentValues[key].trim().toLowerCase() : currentValues[key].trim();
      if (requestedValue === currentValue) return [];

      return [{ field: key, label, currentValue: currentValues[key], requestedValue }];
    }));

    if (changes.length === 0) {
      setError("Enter at least one new value that differs from your saved details.");
      return;
    }
    if (changes.some((change) => (change.field === "name" || change.field === "surname") && change.requestedValue.length < 2)) {
      setError("Enter a valid first name and surname with at least two characters.");
      return;
    }
    if (changes.some((change) => change.field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(change.requestedValue))) {
      setError("Enter a valid email address.");
      return;
    }
    if (changes.some((change) => change.field === "phone" && !/^\+91[6-9]\d{9}$/.test(change.requestedValue))) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    const request: SavedChangeRequest = {
      id: crypto.randomUUID(),
      userId: accountUser.id,
      role: isEmployer ? "employer" : "customer",
      createdAt: new Date().toISOString(),
      status: "pending",
      changes
    };

    try {
      const savedRequests = window.localStorage.getItem(REQUESTS_KEY);
      const parsedRequests: unknown = savedRequests ? JSON.parse(savedRequests) : [];
      if (!Array.isArray(parsedRequests)) throw new Error("Saved requests are not in the expected format.");
      window.localStorage.setItem(REQUESTS_KEY, JSON.stringify([...parsedRequests, request]));
      setRequestedValues({ ...initialRequestedValues });
      setSubmitted(true);
    } catch (cause) {
      console.error("Unable to save profile change request", cause);
      setError("Unable to submit your request. Please try again.");
    }
  }

  return (
    <div>
      <header className="mb-6">
        <p className="text-sm font-bold text-brand">Account support</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Raise A Request</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {isEmployer
            ? "Some account identity and verification details can’t be changed directly. Enter the correct value beside each saved detail you want updated. Your account will remain unchanged until the request is reviewed."
            : "Some personal details can’t be changed directly. Enter the correct value beside each saved detail you want updated. Your account will remain unchanged until the request is reviewed."}
        </p>
      </header>

      <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-7">
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand/15 bg-mint/60 p-4">
          <ClipboardCheck className="mt-0.5 shrink-0 text-brand" size={20} aria-hidden="true" />
          <p className="text-sm leading-6 text-slate-700">Current details are locked for reference. Leave a requested value blank if you don’t want to change that detail.</p>
        </div>

        {submitted && <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">Your change request has been submitted for review.</p>}
        {error && <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="hidden grid-cols-2 gap-6 border-b border-line pb-2 text-xs font-bold uppercase tracking-wide text-slate-500 sm:grid">
            <p>Current saved details</p>
            <p>Requested new values</p>
          </div>
          {fieldGroups.map((group) => (
            <div className="grid gap-3 border-b border-line pb-5 last:border-0 last:pb-0 sm:grid-cols-2 sm:gap-6" key={group[0].key}>
              <div className={`grid gap-3 ${group.length > 1 ? "grid-cols-2" : ""}`}>
                {group.map(({ key, label }) => (
                  <div key={key}>
                    <label className={`${lockedLabelClass} sm:hidden`} htmlFor={`current-${key}`}>Current {label}</label>
                    <label className={`${lockedLabelClass} hidden sm:block`} htmlFor={`current-${key}`}>{label}</label>
                    <input className={inputClass} disabled id={`current-${key}`} placeholder="Not provided" type="text" value={currentValues[key]} />
                  </div>
                ))}
              </div>
              <div className={`grid gap-3 ${group.length > 1 ? "grid-cols-2" : ""}`}>
                {group.map(({ key, label, inputType }) => (
                  <div key={key}>
                    <label className={labelClass} htmlFor={`requested-${key}`}>New {label}</label>
                    <input
                      autoComplete="off"
                      className={inputClass}
                      id={`requested-${key}`}
                      onChange={(event) => {
                        setRequestedValues((current) => ({ ...current, [key]: event.target.value }));
                        setSubmitted(false);
                      }}
                      placeholder={`Enter updated ${label.toLowerCase()}`}
                      type={inputType}
                      value={requestedValues[key]}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brandDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2" type="submit">
              <Send size={16} aria-hidden="true" /> Submit Request <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
