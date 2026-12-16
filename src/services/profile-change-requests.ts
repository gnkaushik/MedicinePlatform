export type ProfileChangeRequestField = "name" | "surname" | "email" | "phone" | "dateOfBirth" | "aadhaar" | "pan" | "drivingLicence";
export type ProfileChangeRequestRole = "customer" | "employer";
export type ProfileChangeRequestStatus = "pending" | "approved";

export type ProfileChange = {
  field: ProfileChangeRequestField;
  label: string;
  currentValue: string;
  requestedValue: string;
};

export type ProfileChangeRequest = {
  id: string;
  userId: string;
  role: ProfileChangeRequestRole;
  accountName?: string;
  accountPhone?: string;
  createdAt: string;
  status: ProfileChangeRequestStatus;
  reviewedAt?: string;
  changes: ProfileChange[];
};

const PROFILE_CHANGE_REQUESTS_KEY = "medicine-platform-profile-change-requests";
const requestFields = new Set<string>(["name", "surname", "email", "phone", "dateOfBirth", "aadhaar", "pan", "drivingLicence"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProfileChange(value: unknown): value is ProfileChange {
  return isRecord(value)
    && typeof value.field === "string"
    && requestFields.has(value.field)
    && typeof value.label === "string"
    && typeof value.currentValue === "string"
    && typeof value.requestedValue === "string";
}

function isProfileChangeRequest(value: unknown): value is ProfileChangeRequest {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.userId === "string"
    && (value.role === "customer" || value.role === "employer")
    && (value.accountName === undefined || typeof value.accountName === "string")
    && (value.accountPhone === undefined || typeof value.accountPhone === "string")
    && typeof value.createdAt === "string"
    && (value.status === "pending" || value.status === "approved")
    && (value.reviewedAt === undefined || typeof value.reviewedAt === "string")
    && Array.isArray(value.changes)
    && value.changes.every(isProfileChange);
}

export function getProfileChangeRequests(): ProfileChangeRequest[] {
  const savedValue = window.localStorage.getItem(PROFILE_CHANGE_REQUESTS_KEY);
  if (!savedValue) return [];

  const parsedValue: unknown = JSON.parse(savedValue);
  if (!Array.isArray(parsedValue) || !parsedValue.every(isProfileChangeRequest)) {
    throw new Error("Saved profile change requests are not in the expected format.");
  }
  return parsedValue;
}

export function saveProfileChangeRequest(request: ProfileChangeRequest) {
  const requests = getProfileChangeRequests();
  if (requests.some((savedRequest) => savedRequest.id === request.id)) {
    throw new Error("This profile change request has already been saved.");
  }
  window.localStorage.setItem(PROFILE_CHANGE_REQUESTS_KEY, JSON.stringify([...requests, request]));
}

export function approveProfileChangeRequest(requestId: string) {
  const requests = getProfileChangeRequests();
  const requestIndex = requests.findIndex((request) => request.id === requestId && request.status === "pending");
  if (requestIndex < 0) throw new Error("This request is no longer pending.");

  const approvedRequest = { ...requests[requestIndex], status: "approved" as const, reviewedAt: new Date().toISOString() };
  requests[requestIndex] = approvedRequest;
  window.localStorage.setItem(PROFILE_CHANGE_REQUESTS_KEY, JSON.stringify(requests));
  return approvedRequest;
}
