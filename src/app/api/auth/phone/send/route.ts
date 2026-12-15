import { NextResponse } from "next/server";
import { isMsg91Configured, normalizePhone, sendMsg91Otp } from "@/auth/msg91";

const DEMO_PHONE = "+919876543210";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: unknown };
    const phone = normalizePhone(body.phone);
    if (!phone) return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });

    if (phone === DEMO_PHONE) return NextResponse.json({ ok: true, demo: true });

    if (!isMsg91Configured()) return NextResponse.json({ error: "MSG91 is not configured for sending real OTP messages." }, { status: 503 });

    await sendMsg91Otp(phone);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Phone OTP send failed", error);
    const message = error instanceof Error ? error.message : "Unable to send the OTP right now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
