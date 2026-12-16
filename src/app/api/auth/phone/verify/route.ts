import { NextResponse } from "next/server";
import { isFast2SmsConfigured, normalizePhone, verifyFast2SmsOtp } from "@/auth/fast2sms";

const DEMO_PHONE = "+919876543210";
const DEMO_EMPLOYER_PHONE = "+919999988888";
const DEMO_OTP = "123456";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: unknown; otp?: unknown };
    const phone = normalizePhone(body.phone);
    const otp = typeof body.otp === "string" ? body.otp.trim() : "";
    if (!phone || !/^\d{6}$/.test(otp)) return NextResponse.json({ error: "Enter the phone number and 6-digit OTP." }, { status: 400 });

    if ((phone === DEMO_PHONE || phone === DEMO_EMPLOYER_PHONE) && otp === DEMO_OTP) {
      return NextResponse.json({ user: { id: phone, name: phone === DEMO_EMPLOYER_PHONE ? "Demo employer" : "Demo user", email: phone === DEMO_EMPLOYER_PHONE ? "employer@medicineplatform.test" : "", phone } });
    }

    if (!isFast2SmsConfigured()) return NextResponse.json({ error: "Fast2SMS is not configured for real phone authentication." }, { status: 503 });

    await verifyFast2SmsOtp(phone, otp);

    return NextResponse.json({ user: { id: phone, name: "Mobile user", email: "", phone } });
  } catch (error) {
    console.error("Phone OTP verification failed", error);
    const message = error instanceof Error ? error.message : "Unable to verify the OTP right now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
