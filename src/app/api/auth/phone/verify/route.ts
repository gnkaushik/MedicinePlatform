import { NextResponse } from "next/server";
import { isMsg91Configured, normalizePhone, verifyMsg91Otp } from "@/auth/msg91";

const DEMO_PHONE = "+919876543210";
const DEMO_OTP = "123456";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { phone?: unknown; otp?: unknown };
    const phone = normalizePhone(body.phone);
    const otp = typeof body.otp === "string" ? body.otp.trim() : "";
    if (!phone || !/^\d{6}$/.test(otp)) return NextResponse.json({ error: "Enter the phone number and 6-digit OTP." }, { status: 400 });

    if (phone === DEMO_PHONE && otp === DEMO_OTP) {
      return NextResponse.json({ user: { id: phone, name: "Demo user", email: "", phone } });
    }

    if (!isMsg91Configured()) return NextResponse.json({ error: "MSG91 is not configured for real phone authentication." }, { status: 503 });

    const verification = await verifyMsg91Otp(phone, otp);
    if (verification?.type !== "success") return NextResponse.json({ error: "That OTP is invalid or expired." }, { status: 401 });

    return NextResponse.json({ user: { id: phone, name: "Mobile user", email: "", phone } });
  } catch (error) {
    console.error("Phone OTP verification failed", error);
    const message = error instanceof Error ? error.message : "Unable to verify the OTP right now. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
