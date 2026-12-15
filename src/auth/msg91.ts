export function normalizePhone(value: unknown) {
  if (typeof value !== "string") return null;
  const enteredPhone = value.replace(/[\s()-]/g, "");
  const compactPhone = enteredPhone.startsWith("+91")
    ? enteredPhone.slice(3)
    : /^91\d{10}$/.test(enteredPhone) ? enteredPhone.slice(2) : enteredPhone;
  return /^\d{10}$/.test(compactPhone) ? `+91${compactPhone}` : null;
}

type Msg91Response = { type?: string; message?: string; request_id?: string };

function getMsg91Config() {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_OTP_TEMPLATE_ID;
  return authKey && templateId ? { authKey, templateId } : null;
}

export function isMsg91Configured() {
  return getMsg91Config() !== null;
}

async function readResponse(response: Response) {
  const body = await response.json().catch(() => null) as Msg91Response | null;
  if (!response.ok || body?.type !== "success") {
    throw new Error(body?.message || "MSG91 could not process the OTP request.");
  }
  return body;
}

export async function sendMsg91Otp(phone: string) {
  const config = getMsg91Config();
  if (!config) throw new Error("MSG91 is not configured for sending real OTP messages.");

  const url = new URL("https://control.msg91.com/api/v5/otp");
  url.search = new URLSearchParams({
    template_id: config.templateId,
    mobile: phone,
    otp_length: "6",
    otp_expiry: "5",
    realTimeResponse: "1"
  }).toString();

  const response = await fetch(url, {
    method: "POST",
    headers: { authkey: config.authKey, "content-type": "application/json" },
    body: JSON.stringify({}),
    cache: "no-store"
  });
  return readResponse(response);
}

export async function verifyMsg91Otp(phone: string, code: string) {
  const config = getMsg91Config();
  if (!config) throw new Error("MSG91 is not configured for real phone authentication.");

  const url = new URL("https://control.msg91.com/api/v5/otp/verify");
  url.search = new URLSearchParams({ otp: code, mobile: phone }).toString();
  const response = await fetch(url, {
    headers: { authkey: config.authKey },
    cache: "no-store"
  });
  const body = await response.json().catch(() => null) as Msg91Response | null;
  if (!response.ok && !body) throw new Error("MSG91 could not verify the OTP.");
  return body;
}
