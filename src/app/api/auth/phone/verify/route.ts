import { NextResponse } from "next/server";
import { isTwilioConfigured, normalizePhone, TEST_OTP, TEST_PHONE, verifyTwilioOtp } from "@/auth/twilio";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: unknown; otp?: unknown };
    const phone = normalizePhone(body.phone);
    const otp = typeof body.otp === "string" ? body.otp.trim() : "";
    if (!phone || !/^\d{4,10}$/.test(otp)) return NextResponse.json({ error: "Enter the phone number and OTP." }, { status: 400 });

    if (!isTwilioConfigured()) {
      if (phone !== TEST_PHONE || otp !== TEST_OTP) return NextResponse.json({ error: "Twilio is not configured for real phone authentication." }, { status: 503 });
      return NextResponse.json({ user: { id: phone, name: "Mobile user", email: "", phone } });
    }

    const verification = await verifyTwilioOtp(phone, otp) as { status?: string } | null;
    if (verification?.status !== "approved") return NextResponse.json({ error: "That OTP is invalid or expired." }, { status: 401 });

    return NextResponse.json({ user: { id: phone, name: "Mobile user", email: "", phone } });
  } catch (error) {
    console.error("Phone OTP verification failed", error);
    return NextResponse.json({ error: "Unable to verify the OTP right now. Please try again." }, { status: 502 });
  }
}
