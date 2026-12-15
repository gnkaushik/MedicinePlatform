import type { AuthSession, SignInCredentials } from "@/auth/types";

const DEMO_ERROR_EMAIL = "error@medicineplatform.test";
const DEMO_OTP = "123456";

export async function signInWithMockService(
  credentials: SignInCredentials
): Promise<AuthSession> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  if (credentials.method === "phone") {
    if (credentials.otp !== DEMO_OTP) {
      throw new Error(`Enter the demo OTP ${DEMO_OTP} to continue.`);
    }

    return {
      user: {
        id: credentials.phone,
        name: "Mobile user",
        email: "",
        phone: credentials.phone
      }
    };
  }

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
