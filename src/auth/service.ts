import type { AuthSession, SignInCredentials } from "@/auth/types";

const DEMO_ERROR_EMAIL = "error@medicineplatform.test";

export function normalizePhoneInput(value: string) {
  const enteredPhone = value.replace(/[\s()-]/g, "");
  const compactPhone = enteredPhone.startsWith("+91")
    ? enteredPhone.slice(3)
    : /^91\d{10}$/.test(enteredPhone) ? enteredPhone.slice(2) : enteredPhone;
  return /^\d{10}$/.test(compactPhone) ? `+91${compactPhone}` : compactPhone;
}

function getErrorMessage(response: Response, body: unknown) {
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
    return body.error;
  }
  return response.status === 429 ? "Too many attempts. Please wait and try again." : "Authentication failed. Please try again.";
}

export async function requestPhoneOtp(phone: string) {
  const response = await fetch("/api/auth/phone/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone })
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(getErrorMessage(response, body));
}

export async function signInWithPhoneOtp(phone: string, otp: string): Promise<AuthSession> {
  const response = await fetch("/api/auth/phone/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, otp })
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(getErrorMessage(response, body));
  return body as AuthSession;
}

export async function signInWithEmailMockService(
  credentials: Extract<SignInCredentials, { method: "email" }>
): Promise<AuthSession> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  if (credentials.email.toLowerCase() === DEMO_ERROR_EMAIL) {
    throw new Error("We couldn't sign you in. Check your details and try again.");
  }

  return {
    user: {
      id: credentials.email.toLowerCase(),
      name: credentials.email.split("@")[0].replace(/[._-]/g, " "),
      email: credentials.email.toLowerCase()
    }
  };
}
