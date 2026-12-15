import { NextResponse } from "next/server";
import { isTwilioConfigured, normalizePhone, sendTwilioOtp, TEST_PHONE } from "@/auth/twilio";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: unknown };
    const phone = normalizePhone(body.phone);
    if (!phone) return NextResponse.json({ error: "Enter a valid phone number in international format." }, { status: 400 });

    if (!isTwilioConfigured()) {
      if (phone === TEST_PHONE) return NextResponse.json({ ok: true, demo: true });
      return NextResponse.json({ error: "Twilio is not configured for sending real OTP messages." }, { status: 503 });
    }

    await sendTwilioOtp(phone);
    return NextResponse.json({ ok: true, demo: false });
  } catch (error) {
    console.error("Phone OTP send failed", error);
    return NextResponse.json({ error: "Unable to send the OTP right now. Please try again." }, { status: 502 });
  }
}
