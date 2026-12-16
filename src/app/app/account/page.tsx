"use client";

import { useEffect, useState } from "react";
import { Bell, ShieldCheck, UserRound } from "lucide-react";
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

const WELLNESS_UPDATES_KEY = "medicine-platform-wellness-updates";

export default function AccountPage() {
  const { user, getEmployerProfileDetails } = useAuth();
  const [wellnessUpdates, setWellnessUpdates] = useState(false);
  const [employerProfile, setEmployerProfile] = useState<ReturnType<typeof getEmployerProfileDetails>>(null);

  useEffect(() => {
    if (!user) return;
    try {
      setWellnessUpdates(window.localStorage.getItem(`${WELLNESS_UPDATES_KEY}:${user.id}`) === "true");
    } catch {
      setWellnessUpdates(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "employer") {
      setEmployerProfile(null);
      return;
    }
    setEmployerProfile(getEmployerProfileDetails(user.email));
  }, [getEmployerProfileDetails, user]);

  function updateWellnessUpdates(enabled: boolean) {
    setWellnessUpdates(enabled);
    if (!user) return;
    try {
      window.localStorage.setItem(`${WELLNESS_UPDATES_KEY}:${user.id}`, String(enabled));
    } catch {
      // Storage can be unavailable in private browsing or restricted contexts.
    }
  }

  if (!user) return null;

  return (
    <div>
      <div className="mb-4">
        <p className="text-sm font-bold text-brand">Your workspace</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Account</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Manage your profile details and healthcare preferences.</p>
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
      {user.role !== "employer" && <>
        <section className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
        <h2 className="flex items-center gap-2 font-bold text-ink"><Bell size={19} className="text-brand" />Preferences</h2>
        <label className="mt-3 flex cursor-pointer items-start gap-3">
          <input checked={wellnessUpdates} onChange={(event) => updateWellnessUpdates(event.target.checked)} type="checkbox" className="mt-0.5 size-4 accent-brand" />
          <span>
            <span className="block text-sm font-semibold text-ink">Wellness notes</span>
            <span className="mt-0.5 block text-xs leading-5 text-slate-500">Show occasional general wellness updates.</span>
          </span>
        </label>
        </section>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-white/70 p-3 text-xs leading-5 text-slate-500"><UserRound size={16} className="mt-0.5 shrink-0 text-brand" />Profile information comes from your authenticated account.</p>
      </>}
    </div>
  );
}
