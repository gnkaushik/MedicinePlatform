"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { normalizePhoneInput, requestPhoneOtp, signInWithEmailMockService, signInWithPhoneOtp } from "@/auth/service";
import type { AuthSession, AuthUser, EmployerRegistrationDetails, RegistrationDetails, SignInCredentials } from "@/auth/types";

type EmployerProfileDetails = Omit<EmployerRegistrationDetails, "password">;

type AuthContextValue = {
  user: AuthUser | null;
  isReady: boolean;
  signIn: (credentials: SignInCredentials) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<void>;
  registerUser: (details: RegistrationDetails, rememberMe: boolean) => Promise<void>;
  registerEmployer: (details: EmployerRegistrationDetails, rememberMe: boolean) => Promise<void>;
  updatePatientDetails: (originalPhone: string, details: RegistrationDetails) => void;
  getEmployerProfileDetails: (email: string) => EmployerProfileDetails | null;
  updateEmployerProfile: (details: EmployerProfileDetails) => void;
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

  const updatePatientDetails = useCallback((originalPhone: string, details: RegistrationDetails) => {
    if (user?.role !== "employer") throw new Error("Only employer admins can update patient details.");

    const normalizedOriginalPhone = normalizePhoneInput(originalPhone);
    const normalizedPhone = normalizePhoneInput(details.phone);
    if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) {
      throw new Error("Enter a valid 10-digit Indian mobile number.");
    }

    const registeredUsers = readRegisteredUsers();
    const savedDetails = readSavedRegistrationDetails();
    const hasRegisteredUser = registeredUsers.some((registeredUser) => normalizePhoneInput(registeredUser.phone ?? "") === normalizedOriginalPhone);
    const hasSavedDetails = savedDetails.some((saved) => normalizePhoneInput(saved.phone) === normalizedOriginalPhone);
    if (!hasRegisteredUser && !hasSavedDetails && normalizedOriginalPhone !== DEMO_PHONE) {
      throw new Error("No patient was found with that mobile number.");
    }

    const phoneAlreadyInUse = registeredUsers.some((registeredUser) => {
      const registeredPhone = normalizePhoneInput(registeredUser.phone ?? "");
      return registeredPhone === normalizedPhone && registeredPhone !== normalizedOriginalPhone;
    }) || savedDetails.some((saved) => {
      const savedPhone = normalizePhoneInput(saved.phone);
      return savedPhone === normalizedPhone && savedPhone !== normalizedOriginalPhone;
    });
    if (phoneAlreadyInUse) throw new Error("That mobile number is already associated with another patient.");

    const updatedDetails: RegistrationDetails = {
      ...details,
      email: details.email.trim().toLowerCase(),
      phone: normalizedPhone
    };
    const existingUser = registeredUsers.find((registeredUser) => normalizePhoneInput(registeredUser.phone ?? "") === normalizedOriginalPhone);
    const updatedUser: AuthUser = {
      id: normalizedPhone,
      name: [updatedDetails.name, updatedDetails.surname].filter(Boolean).join(" "),
      email: updatedDetails.email,
      phone: normalizedPhone,
      role: "customer"
    };
    const nextUsers = registeredUsers.filter((registeredUser) => normalizePhoneInput(registeredUser.phone ?? "") !== normalizedOriginalPhone);
    window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...nextUsers, { ...existingUser, ...updatedUser }]));
    const nextSavedDetails = savedDetails.filter((saved) => normalizePhoneInput(saved.phone) !== normalizedOriginalPhone);
    window.localStorage.setItem(REGISTRATION_DETAILS_KEY, JSON.stringify([...nextSavedDetails, updatedDetails]));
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

  const getEmployerProfileDetails = useCallback((email: string) => {
    const employer = readEmployers().find((savedEmployer) => savedEmployer.email.toLowerCase() === email.trim().toLowerCase());
    if (!employer) return null;
    return {
      name: employer.name,
      surname: employer.surname,
      email: employer.email,
      phone: employer.phone,
      businessName: employer.businessName,
      businessType: employer.businessType,
      address: employer.address,
      addressLine2: employer.addressLine2,
      addressLine3: employer.addressLine3,
      city: employer.city,
      state: employer.state,
      postalCode: employer.postalCode,
      aadhaar: employer.aadhaar,
      pan: employer.pan,
      drivingLicence: employer.drivingLicence
    };
  }, []);

  const updateEmployerProfile = useCallback((details: EmployerProfileDetails) => {
    if (user?.role !== "employer") throw new Error("Only employer accounts can update employer profile details.");

    const normalizedEmail = user.email.trim().toLowerCase();
    const employers = readEmployers();
    const existing = employers.find((employer) => employer.email.toLowerCase() === normalizedEmail);
    const nameParts = user.name.trim().split(/\s+/);
    const updatedUser = { ...user };
    const updatedEmployer: EmployerRegistrationDetails & { user: AuthUser } = {
      ...details,
      name: existing?.name ?? nameParts[0] ?? "",
      surname: existing?.surname ?? nameParts.slice(1).join(" "),
      email: normalizedEmail,
      phone: normalizePhoneInput(user.phone ?? details.phone),
      password: existing?.password ?? "",
      user: updatedUser
    };
    const updatedEmployers = employers.filter((employer) => employer.email.toLowerCase() !== normalizedEmail);
    window.localStorage.setItem(EMPLOYERS_KEY, JSON.stringify([...updatedEmployers, updatedEmployer]));
  }, [user]);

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

  const value = useMemo(() => ({ user, isReady, signIn, sendPhoneOtp, registerUser, registerEmployer, updatePatientDetails, getEmployerProfileDetails, updateEmployerProfile, getRegistrationDetails, findPatientByPhone, signOut }), [user, isReady, signIn, sendPhoneOtp, registerUser, registerEmployer, updatePatientDetails, getEmployerProfileDetails, updateEmployerProfile, getRegistrationDetails, findPatientByPhone, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
