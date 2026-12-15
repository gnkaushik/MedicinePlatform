const E164_PHONE = /^\+[1-9]\d{9,14}$/;
export const TEST_PHONE = "+919876543210";
export const TEST_OTP = "123456";

export function normalizePhone(value: unknown) {
  if (typeof value !== "string") return null;
  const compactPhone = value.replace(/[\s()-]/g, "");
  const phone = /^\d{10}$/.test(compactPhone) ? `+91${compactPhone}` : compactPhone;
  return E164_PHONE.test(phone) ? phone : null;
}

async function callTwilio(path: string, params: URLSearchParams) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

  if (!accountSid || !authToken || !verifyServiceSid) {
    return null;
  }

  const authorization = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const response = await fetch(`https://verify.twilio.com/v2/Services/${verifyServiceSid}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params,
    cache: "no-store"
  });
  const body = await response.json().catch(() => null) as { message?: string } | null;

  if (!response.ok) {
    throw new Error(body?.message || "Twilio could not process the request.");
  }

  return body;
}

export function isTwilioConfigured() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_VERIFY_SERVICE_SID);
}

export function sendTwilioOtp(phone: string) {
  return callTwilio("Verifications", new URLSearchParams({ To: phone, Channel: "sms" }));
}

export function verifyTwilioOtp(phone: string, code: string) {
  return callTwilio("VerificationCheck", new URLSearchParams({ To: phone, Code: code }));
}
