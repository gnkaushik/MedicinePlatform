"use client";

import { ArrowRight, FlaskConical, HeartPulse, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/auth/auth-context";

export function HomePage() {
  const { user, isReady } = useAuth();
  const isSignedIn = isReady && Boolean(user);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-app flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 rounded-xl" aria-label="Medicine Platform home">
            <span className="grid size-10 place-items-center rounded-2xl bg-brand text-white shadow-soft"><HeartPulse size={21} strokeWidth={2.5} /></span>
            <span className="text-base font-bold tracking-tight text-ink">Medicine Platform</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/employer-registration" className="hidden rounded-xl border border-brand bg-mint px-3 py-2.5 text-sm font-bold text-brand transition hover:bg-brand/10 sm:inline-flex">Become an Employer</Link>
            {isSignedIn ? <>
              {user?.role !== "employer" && <Link href="/register?mode=edit" className="rounded-xl border border-line px-3 py-2.5 text-sm font-bold text-ink transition hover:border-brand hover:text-brand sm:px-4">Update Personal Details</Link>}
              <Link href="/app" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brandDark">Workspace</Link>
            </> : <>
              <Link href="/register" className="rounded-xl border border-line px-4 py-2.5 text-sm font-bold text-ink transition hover:border-brand hover:text-brand">Register</Link>
              <Link href="/sign-in" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brandDark">Sign in</Link>
            </>}
          </div>
        </div>
      </header>
      <main>
        <section className="container-app grid gap-8 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">Medicine Platform · Care workspace</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-6xl">A clearer way to coordinate care.</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">Explore convenient home collection lab tests and manage your healthcare account in one calm place.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/lab-tests" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-brandDark">Explore lab tests <ArrowRight size={17} /></Link>
              <Link href="/employer-registration" className="inline-flex items-center gap-2 rounded-xl border border-brand bg-mint px-5 py-3.5 text-sm font-bold text-brand hover:bg-brand/10">Become an Employer <ArrowRight size={17} /></Link>
              {isSignedIn ? user?.role !== "employer" && <Link href="/register?mode=edit" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3.5 text-sm font-bold text-ink hover:border-brand">Update Personal Details</Link> : <>
                <Link href="/register" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3.5 text-sm font-bold text-ink hover:border-brand">Register</Link>
                <Link href="/sign-in" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3.5 text-sm font-bold text-ink hover:border-brand">Sign in</Link>
              </>}
            </div>
            <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-brand" /> Secure workspace</span>
              <span className="inline-flex items-center gap-2"><HeartPulse size={16} className="text-brand" /> Care-focused experience</span>
            </div>
          </div>
          <div className="rounded-3xl bg-ink p-7 text-white shadow-soft sm:p-8">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/10 text-mint"><FlaskConical size={28} /></span>
            <h2 className="mt-5 text-2xl font-bold">Home collection lab tests</h2>
            <p className="mt-2 leading-7 text-slate-300">Compare wellness, diabetes, heart health, and thyroid screening options with preparation guidance and sample availability.</p>
            <Link href="/lab-tests" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-mint hover:text-white">View the lab catalog <ArrowRight size={17} /></Link>
          </div>
        </section>
        <section className="container-app pb-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-brand/20 bg-mint p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand">For healthcare providers</p>
              <h2 className="mt-2 text-2xl font-bold text-ink">Become an Employer?</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Register your organization and verify your Aadhaar, PAN, and driving licence to get an employer admin account.</p>
            </div>
            <Link href="/employer-registration" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-brandDark">Become an Employer <ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>
    </>
  );
}
