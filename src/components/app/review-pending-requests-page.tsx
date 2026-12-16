"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardList } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/auth-context";
import type { RegistrationDetails } from "@/auth/types";
import { approveProfileChangeRequest, getProfileChangeRequests, type ProfileChangeRequest } from "@/services/profile-change-requests";

function formatRequestDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export function ReviewPendingRequestsPage() {
  const router = useRouter();
  const { user, isReady, findPatientByPhone, updatePatientDetails } = useAuth();
  const [requests, setRequests] = useState<ProfileChangeRequest[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [approvingRequestId, setApprovingRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isReady) return;
    if (user?.role !== "employer") {
      router.replace("/app");
      return;
    }

    try {
      setRequests(getProfileChangeRequests().filter((request) => request.role === "customer" && request.status === "pending"));
    } catch (cause) {
      console.error("Unable to load pending profile change requests", cause);
      setError("Unable to load pending requests. Please refresh and try again.");
    } finally {
      setIsLoaded(true);
    }
  }, [isReady, router, user]);

  if (!isReady || user?.role !== "employer" || !isLoaded) return null;
  const employerUser = user;

  function handleApprove(request: ProfileChangeRequest) {
    if (employerUser.role !== "employer") return;
    setError(null);
    setSuccess(null);
    setApprovingRequestId(request.id);

    try {
      const originalPhone = request.accountPhone || request.userId;
      const currentDetails = findPatientByPhone(originalPhone);
      if (!currentDetails) throw new Error("The patient profile could not be found.");

      const updatedDetails: RegistrationDetails = { ...currentDetails };
      for (const change of request.changes) {
        switch (change.field) {
          case "name":
            updatedDetails.name = change.requestedValue;
            break;
          case "surname":
            updatedDetails.surname = change.requestedValue;
            break;
          case "email":
            updatedDetails.email = change.requestedValue;
            break;
          case "phone":
            updatedDetails.phone = change.requestedValue;
            break;
          case "dateOfBirth":
            updatedDetails.dateOfBirth = change.requestedValue;
            break;
          default:
            throw new Error(`The field "${change.label}" cannot be applied to a patient profile.`);
        }
      }

      updatePatientDetails(originalPhone, updatedDetails);
      approveProfileChangeRequest(request.id);
      setRequests((current) => current.filter((savedRequest) => savedRequest.id !== request.id));
      setSuccess(`Approved the request and updated ${request.accountName || "the patient"}’s profile.`);
    } catch (cause) {
      console.error("Unable to approve profile change request", cause);
      setError(cause instanceof Error ? cause.message : "Unable to approve this request. Please try again.");
    } finally {
      setApprovingRequestId(null);
    }
  }

  return (
    <div>
      <header className="mb-6">
        <p className="text-sm font-bold text-brand">Employer admin</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Review Pending Requests</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Review requested patient identity changes. Approving a request updates the patient’s saved profile.</p>
      </header>

      {error && <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
      {success && <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">{success}</p>}

      {requests.length === 0 ? (
        <section className="grid min-h-56 place-items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <div>
            <span className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-mint text-brand"><ClipboardList size={23} aria-hidden="true" /></span>
            <h2 className="text-lg font-bold text-ink">No pending requests</h2>
            <p className="mt-1 text-sm text-slate-600">Patient profile change requests will appear here.</p>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-600">{requests.length} pending request{requests.length === 1 ? "" : "s"}</p>
          {requests.map((request) => (
            <section className="rounded-3xl border border-line bg-white p-4 shadow-soft sm:p-5" key={request.id}>
              <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-brand">Patient profile update</p>
                  <h2 className="mt-1 text-lg font-bold text-ink">{request.accountName || "Patient"}</h2>
                  <p className="mt-1 text-sm text-slate-600">{request.accountPhone || request.userId}</p>
                </div>
                <p className="text-xs text-slate-500">Submitted {formatRequestDate(request.createdAt)}</p>
              </header>

              <div className="overflow-hidden rounded-2xl border border-line">
                <div className="hidden grid-cols-[minmax(150px,0.55fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 sm:grid">
                  <p>Field</p>
                  <p>Current value</p>
                  <p>Requested value</p>
                </div>
                {request.changes.map((change) => (
                  <div className="grid gap-3 border-t border-line p-3 sm:grid-cols-[minmax(150px,0.55fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-4 sm:px-4" key={change.field}>
                    <h3 className="text-sm font-bold text-ink">{change.label}</h3>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:hidden">Current value</p>
                      <p className="mt-1 break-words text-sm text-slate-700">{change.currentValue || "Not provided"}</p>
                    </div>
                    <div className="rounded-xl border border-brand/20 bg-mint/50 px-3 py-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-brand sm:hidden">Requested value</p>
                      <p className="mt-1 break-words text-sm font-semibold text-ink">{change.requestedValue}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brandDark disabled:cursor-wait disabled:opacity-70"
                  disabled={approvingRequestId !== null}
                  onClick={() => handleApprove(request)}
                  type="button"
                >
                  <Check size={17} aria-hidden="true" />
                  {approvingRequestId === request.id ? "Approving..." : "Approve & Update Profile"}
                </button>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
