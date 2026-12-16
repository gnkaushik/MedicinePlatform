import { NextResponse } from "next/server";
import { isFast2SmsConfigured, normalizePhone, sendFast2SmsOtp } from "@/auth/fast2sms";

const DEMO_PHONE = "+919876543210";
const DEMO_EMPLOYER_PHONE = "+919999988888";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: unknown };
    const phone = normalizePhone(body.phone);
    if (!phone) return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });

    if (phone === DEMO_PHONE || phone === DEMO_EMPLOYER_PHONE) return NextResponse.json({ ok: true, demo: true });

    if (!isFast2SmsConfigured()) return NextResponse.json({ error: "Fast2SMS is not configured for sending real OTP messages." }, { status: 503 });

    await sendFast2SmsOtp(phone);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Phone OTP send failed", error);
    const message = error instanceof Error ? error.message : "Unable to send the OTP right now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
