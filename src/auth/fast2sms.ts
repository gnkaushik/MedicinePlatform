export function normalizePhone(value: unknown) {
  if (typeof value !== "string") return null;
  const enteredPhone = value.replace(/[\s()-]/g, "");
  const compactPhone = enteredPhone.startsWith("+91")
    ? enteredPhone.slice(3)
    : /^91\d{10}$/.test(enteredPhone) ? enteredPhone.slice(2) : enteredPhone;
  return /^[6-9]\d{9}$/.test(compactPhone) ? `+91${compactPhone}` : null;
}

type Fast2SmsResponse = { return?: boolean; message?: string; request_id?: string };

function getFast2SmsConfig() {
  const apiKey = process.env.FAST2SMS_API_KEY;
  const otpId = process.env.FAST2SMS_OTP_ID;
  return apiKey && otpId ? { apiKey, otpId } : null;
}

export function isFast2SmsConfigured() {
  return getFast2SmsConfig() !== null;
}

async function postOtp(path: "send" | "verify", body: Record<string, string | number>) {
  const config = getFast2SmsConfig();
  if (!config) throw new Error("Fast2SMS is not configured for real phone authentication.");

  const response = await fetch(`https://www.fast2sms.com/dev/otp/${path}`, {
    method: "POST",
    headers: {
      authorization: config.apiKey,
      accept: "application/json",
      "content-type": "application/json"
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });
  const result = await response.json().catch(() => null) as Fast2SmsResponse | null;
  if (!response.ok || result?.return !== true) {
    throw new Error(result?.message || `Fast2SMS could not ${path} the OTP.`);
  }
}

export async function sendFast2SmsOtp(phone: string) {
  const config = getFast2SmsConfig();
  if (!config) throw new Error("Fast2SMS is not configured for sending real OTP messages.");

  await postOtp("send", {
    mobile: phone.slice(3),
    otp_id: config.otpId,
    otp_length: 6,
    otp_expiry: 5
  });
}

export async function verifyFast2SmsOtp(phone: string, code: string) {
  await postOtp("verify", { mobile: phone.slice(3), otp: code });
  return true;
}
