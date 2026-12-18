"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/auth/auth-context";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "MP";
}

function maskIdentifier(value?: string) {
  if (!value) return "Not provided";
  const identifier = value.replace(/[^a-z\d]/gi, "");
  return identifier.length <= 4 ? "****" : `${"*".repeat(identifier.length - 4)}${identifier.slice(-4)}`;
}

export default function AccountPage() {
  const { user, getEmployerProfileDetails, getRegistrationDetails } = useAuth();
  const [employerProfile, setEmployerProfile] = useState<ReturnType<typeof getEmployerProfileDetails>>(null);
  const [patientProfile, setPatientProfile] = useState<ReturnType<typeof getRegistrationDetails>>(null);

  useEffect(() => {
    if (!user || user.role !== "employer") {
      setEmployerProfile(null);
      return;
    }
    setEmployerProfile(getEmployerProfileDetails(user.email));
  }, [getEmployerProfileDetails, user]);

  useEffect(() => {
    if (!user || user.role === "employer" || !user.phone) {
      setPatientProfile(null);
      return;
    }
    setPatientProfile(getRegistrationDetails(user.phone));
  }, [getRegistrationDetails, user]);

  if (!user) return null;

  return (
    <div>
      <div className="mb-4">
        <p className="text-sm font-bold text-brand">Your workspace</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Account</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Review your profile details.</p>
      </div>
      <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
        <div className="flex items-center gap-4 border-b border-line bg-gradient-to-r from-mint to-white p-4 sm:p-5">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand text-lg font-bold text-white">{initials(user.name)}</span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand">Profile</p>
            <h2 className="mt-1 text-xl font-bold capitalize text-ink">{user.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{user.phone || user.email || "Contact details unavailable"}</p>
          </div>
          <span className="ml-auto hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand sm:inline-flex"><ShieldCheck size={14} /> Signed in</span>
        </div>
        <dl className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:p-5">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Name</dt>
            <dd className="mt-1 text-sm font-semibold capitalize text-ink">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</dt>
            <dd className="mt-1 break-all text-sm font-semibold text-ink">{user.email || "Not provided"}</dd>
          </div>
          <Link className="order-last inline-flex w-fit items-center justify-center rounded-xl border border-brand px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:order-none sm:col-start-3 sm:row-start-1" href={user.role === "employer" ? "/app/account/edit" : "/register?mode=edit"}>Edit Details</Link>
          <div className="sm:col-start-1 sm:row-start-2">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Phone</dt>
            <dd className="mt-1 text-sm text-slate-500">{user.phone || "Not added"}</dd>
          </div>
          {user.role !== "employer" && <>
            <div className="sm:col-start-2 sm:row-start-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Gender</dt>
              <dd className="mt-1 text-sm text-slate-500">{patientProfile?.gender || "Not provided"}</dd>
            </div>
            <div className="sm:col-start-3 sm:row-start-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date of Birth</dt>
              <dd className="mt-1 text-sm text-slate-500">{patientProfile?.dateOfBirth || "Not provided"}</dd>
            </div>
          </>}
          {user.role === "employer" && <>
            <div className="sm:col-start-2 sm:row-start-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Aadhaar</dt>
              <dd className="mt-1 text-sm text-slate-500">{maskIdentifier(employerProfile?.aadhaar)}</dd>
            </div>
            <div className="sm:col-start-3 sm:row-start-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">PAN</dt>
              <dd className="mt-1 text-sm text-slate-500">{maskIdentifier(employerProfile?.pan)}</dd>
            </div>
            <div className="sm:col-start-1 sm:row-start-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Driving Licence</dt>
              <dd className="mt-1 text-sm text-slate-500">{maskIdentifier(employerProfile?.drivingLicence)}</dd>
            </div>
          </>}
        </dl>
      </section>
    </div>
  );
}
