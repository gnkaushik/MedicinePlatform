"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, FlaskConical, HeartPulse } from "lucide-react";
import Link from "next/link";
import { mockLabTests } from "@/data/healthcare-services";
import { useAuth } from "@/auth/auth-context";
import { useHealthcareBooking, type LabBooking } from "@/services/booking-context";

function formatBookingDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString();
}

export default function OverviewPage() {
  const { user } = useAuth();
  const { getRecentLabBookings, getRecentLabTestIds } = useHealthcareBooking();
  const [recentBookings, setRecentBookings] = useState<LabBooking[]>([]);
  const [recentTestIds, setRecentTestIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setRecentBookings([]);
      setRecentTestIds([]);
      return;
    }
    setRecentBookings(getRecentLabBookings().slice(0, 10));
    setRecentTestIds(getRecentLabTestIds().slice(0, 5));
  }, [getRecentLabBookings, getRecentLabTestIds, user]);

  const recentlyViewedTests = recentTestIds
    .map((testId) => mockLabTests.find((test) => test.id === testId))
    .filter((test) => test !== undefined);

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-semibold text-brand">Your workspace</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Overview</h1>
        <p className="mt-2 max-w-2xl leading-6 text-slate-600">Explore available lab services and view your account details.</p>
      </div>
      <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
        <div className="border-b border-line px-6 py-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Workspace status</p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-ink">A healthy start</h2>
        </div>
        <div className="grid gap-6 px-6 py-7 sm:grid-cols-[auto_1fr] sm:px-8 sm:py-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-mint text-brand"><HeartPulse size={24} /></span>
          <div>
            <p className="font-semibold text-ink">Your care workspace is ready</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Browse home collection lab tests and review your account information.</p>
            <Link href="/lab-tests" className="group mt-6 inline-flex items-center gap-3 rounded-2xl border border-line p-4 hover:border-brand/30">
              <span className="grid size-10 place-items-center rounded-xl bg-mint text-brand"><FlaskConical size={19} /></span>
              <span><span className="block text-sm font-bold text-ink">Lab tests</span><span className="block text-xs text-slate-500">View sample collections</span></span>
              <ArrowRight size={16} className="text-brand" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink"><CalendarDays size={19} className="text-brand" />Previously booked tests</h2>
          {recentBookings.length ? <ul className="mt-4 divide-y divide-line">
            {recentBookings.map((booking) => {
              const test = mockLabTests.find((entry) => entry.id === booking.testId);
              return <li key={booking.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <Link href={`/lab-tests/${booking.testId}`} className="font-semibold text-ink hover:text-brand">{test?.name ?? booking.testId}</Link>
                  <p className="mt-1 truncate text-xs text-slate-500">{booking.initiatedByEmployer ? `Booked for ${booking.patientName}` : booking.patientName}</p>
                </div>
                <time className="shrink-0 text-xs text-slate-500" dateTime={booking.bookedAt}>{formatBookingDate(booking.bookedAt)}</time>
              </li>;
            })}
          </ul> : <p className="mt-3 text-sm text-slate-500">No recent bookings yet.</p>}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink"><FlaskConical size={19} className="text-brand" />Recently viewed tests</h2>
          {recentlyViewedTests.length ? <ul className="mt-4 divide-y divide-line">
            {recentlyViewedTests.map((test) => <li key={test.id} className="py-3 first:pt-0 last:pb-0">
              <Link href={`/lab-tests/${test.id}`} className="flex items-center justify-between gap-3 font-semibold text-ink hover:text-brand">
                <span>{test.name}<span className="mt-1 block text-xs font-normal text-slate-500">{test.category}</span></span>
                <ArrowRight size={16} className="shrink-0 text-brand" />
              </Link>
            </li>)}
          </ul> : <p className="mt-3 text-sm text-slate-500">Tests you view will appear here.</p>}
        </section>
      </div>
    </div>
  );
}
