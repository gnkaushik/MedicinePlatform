"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { normalizePhoneInput, requestPhoneOtp, signInWithEmailMockService, signInWithPhoneOtp } from "@/auth/service";
import type { AuthSession, AuthUser, EmployerRegistrationDetails, RegistrationDetails, SignInCredentials } from "@/auth/types";

type AuthContextValue = {
  user: AuthUser | null;
  isReady: boolean;
  signIn: (credentials: SignInCredentials) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<void>;
  registerUser: (details: RegistrationDetails, rememberMe: boolean) => Promise<void>;
  bookPatient: (details: RegistrationDetails) => void;
  registerEmployer: (details: EmployerRegistrationDetails, rememberMe: boolean) => Promise<void>;
  getRegistrationDetails: (phone: string) => RegistrationDetails | null;
  findPatientByPhone: (phone: string) => RegistrationDetails | null;
  signOut: () => void;
};

const SESSION_KEY = "medicine-platform-session";
const REGISTERED_USERS_KEY = "medicine-platform-registered-users";
const REGISTRATION_DETAILS_KEY = "medicine-platform-registration-details";
const LEGACY_PATIENT_BOOKINGS_KEY = "medicine-platform-patient-bookings";
const EMPLOYERS_KEY = "medicine-platform-employers";
const DEMO_PHONE = "+919876543210";
const DEMO_EMPLOYER_PHONE = "+919999988888";
const AuthContext = createContext<AuthContextValue | null>(null);

function readSession(storage: Storage): AuthSession | null {
  try {
    const value = storage.getItem(SESSION_KEY);
    return value ? (JSON.parse(value) as AuthSession) : null;
  } catch {
    storage.removeItem(SESSION_KEY);
    return null;
  }
}

function readRegisteredUsers(): AuthUser[] {
  try {
    const value = window.localStorage.getItem(REGISTERED_USERS_KEY);
    return value ? (JSON.parse(value) as AuthUser[]) : [];
  } catch {
    return [];
  }
}

function readSavedRegistrationDetails(): RegistrationDetails[] {
  try {
    const value = window.localStorage.getItem(REGISTRATION_DETAILS_KEY);
    return value ? (JSON.parse(value) as RegistrationDetails[]) : [];
  } catch {
    return [];
  }
}

function readEmployers(): Array<EmployerRegistrationDetails & { user: AuthUser }> {
  try {
    const value = window.localStorage.getItem(EMPLOYERS_KEY);
    return value ? (JSON.parse(value) as Array<EmployerRegistrationDetails & { user: AuthUser }>) : [];
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_PATIENT_BOOKINGS_KEY);
    } catch (error) {
      console.error("Unable to clear saved patient booking details", error);
    }
    const session = readSession(window.localStorage) ?? readSession(window.sessionStorage);
    setUser(session?.user ?? null);
    setIsReady(true);
  }, []);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    const session = credentials.method === "phone"
      ? await signInWithPhoneOtp(credentials.phone, credentials.otp)
      : await signInWithEmailMockService(credentials);
    const authenticatedUser = credentials.method === "phone"
      ? credentials.role === "employer"
        ? readEmployers().find((employer) => normalizePhoneInput(employer.phone) === credentials.phone)?.user
          ?? (credentials.phone === DEMO_EMPLOYER_PHONE ? { id: credentials.phone, name: "Demo employer", email: "employer@medicineplatform.test", phone: credentials.phone, role: "employer" as const } : null)
        : readRegisteredUsers().find((registeredUser) => registeredUser.phone === credentials.phone)
          ?? (credentials.phone === DEMO_PHONE ? { ...session.user, role: "customer" as const } : null)
      : credentials.role === "employer"
        ? readEmployers().find((employer) => employer.email.toLowerCase() === credentials.email.toLowerCase() && employer.password === credentials.password)?.user ?? null
        : session.user;

    if (!authenticatedUser) {
      const error = new Error("Registration required");
      error.name = "RegistrationRequiredError";
      throw error;
    }

    const authenticatedSession = { user: authenticatedUser };
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);

    const storage = credentials.rememberMe ? window.localStorage : window.sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify(authenticatedSession));
    setUser(authenticatedSession.user);
  }, []);

  const sendPhoneOtp = useCallback(async (phone: string) => {
    await requestPhoneOtp(phone);
  }, []);

  const registerUser = useCallback(async (details: RegistrationDetails, rememberMe: boolean) => {
    const user: AuthUser = {
      id: details.phone,
      name: [details.name, details.surname].filter(Boolean).join(" "),
      email: details.email,
      phone: details.phone,
      role: "customer"
    };
    const users = readRegisteredUsers().filter((registeredUser) => registeredUser.phone !== details.phone);
    window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, user]));
    const savedDetails = readSavedRegistrationDetails().filter((saved) => saved.phone !== details.phone);
    window.localStorage.setItem(REGISTRATION_DETAILS_KEY, JSON.stringify([...savedDetails, details]));
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify({ user }));
    setUser(user);
  }, []);

  const bookPatient = useCallback((details: RegistrationDetails) => {
    if (user?.role !== "employer") {
      throw new Error("Only employer admins can book for a patient.");
    }

    const phone = normalizePhoneInput(details.phone);
    if (!/^\+91[6-9]\d{9}$/.test(phone)) {
      throw new Error("Enter a valid 10-digit Indian mobile number.");
    }

    const patientDetails = { ...details, phone };
    const patient: AuthUser = {
      id: phone,
      name: [details.name, details.surname].filter(Boolean).join(" "),
      email: details.email,
      phone,
      role: "customer"
    };
    const users = readRegisteredUsers().filter((registeredUser) => normalizePhoneInput(registeredUser.phone ?? "") !== phone);
    window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, patient]));
    const savedDetails = readSavedRegistrationDetails().filter((saved) => normalizePhoneInput(saved.phone) !== phone);
    window.localStorage.setItem(REGISTRATION_DETAILS_KEY, JSON.stringify([...savedDetails, patientDetails]));
  }, [user]);

  const registerEmployer = useCallback(async (details: EmployerRegistrationDetails, rememberMe: boolean) => {
    const normalizedEmail = details.email.trim().toLowerCase();
    const normalizedPhone = normalizePhoneInput(details.phone);
    const user: AuthUser = {
      id: `employer:${normalizedEmail}`,
      name: [details.name, details.surname].filter(Boolean).join(" "),
      email: normalizedEmail,
      phone: normalizedPhone,
      role: "employer"
    };
    const employers = readEmployers().filter((employer) => employer.email.toLowerCase() !== normalizedEmail);
    window.localStorage.setItem(EMPLOYERS_KEY, JSON.stringify([...employers, { ...details, email: normalizedEmail, phone: normalizedPhone, user }]));
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify({ user }));
    setUser(user);
  }, []);

  const getRegistrationDetails = useCallback((phone: string) => {
    const normalizedPhone = normalizePhoneInput(phone);
    return readSavedRegistrationDetails().find((details) => normalizePhoneInput(details.phone) === normalizedPhone) ?? null;
  }, []);

  const findPatientByPhone = useCallback((phone: string) => {
    const normalizedPhone = normalizePhoneInput(phone);
    if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) return null;

    const savedDetails = readSavedRegistrationDetails().find((details) => normalizePhoneInput(details.phone) === normalizedPhone);
    if (savedDetails) return savedDetails;

    const patient = readRegisteredUsers().find((registeredUser) => normalizePhoneInput(registeredUser.phone ?? "") === normalizedPhone)
      ?? (normalizedPhone === DEMO_PHONE
        ? { id: DEMO_PHONE, name: "Demo patient", email: "patient@medicineplatform.test", phone: DEMO_PHONE, role: "customer" as const }
        : null);
    if (!patient) return null;

    const nameParts = patient.name.trim().split(/\s+/);
    return {
      name: nameParts.slice(0, -1).join(" ") || nameParts[0] || "",
      surname: nameParts.length > 1 ? nameParts[nameParts.length - 1] : "",
      email: patient.email,
      phone: normalizedPhone,
      gender: "",
      dateOfBirth: "",
      heightFeet: "",
      heightInches: "",
      weightKg: "",
      maritalStatus: "",
      address: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      emergencyFirstName: "",
      emergencyLastName: "",
      emergencyRelationship: "",
      emergencyPhone: "",
      takingMedications: "",
      hasAllergies: ""
    };
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, isReady, signIn, sendPhoneOtp, registerUser, bookPatient, registerEmployer, getRegistrationDetails, findPatientByPhone, signOut }), [user, isReady, signIn, sendPhoneOtp, registerUser, bookPatient, registerEmployer, getRegistrationDetails, findPatientByPhone, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
