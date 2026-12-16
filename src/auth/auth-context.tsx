"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { requestPhoneOtp, signInWithEmailMockService, signInWithPhoneOtp } from "@/auth/service";
import type { AuthSession, AuthUser, RegistrationDetails, SignInCredentials } from "@/auth/types";

type AuthContextValue = {
  user: AuthUser | null;
  isReady: boolean;
  signIn: (credentials: SignInCredentials) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<void>;
  registerUser: (details: RegistrationDetails, rememberMe: boolean) => Promise<void>;
  getRegistrationDetails: (phone: string) => RegistrationDetails | null;
  signOut: () => void;
};

const SESSION_KEY = "medicine-platform-session";
const REGISTERED_USERS_KEY = "medicine-platform-registered-users";
const REGISTRATION_DETAILS_KEY = "medicine-platform-registration-details";
const DEMO_PHONE = "+919876543210";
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

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const session = readSession(window.localStorage) ?? readSession(window.sessionStorage);
    setUser(session?.user ?? null);
    setIsReady(true);
  }, []);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    const session = credentials.method === "phone"
      ? await signInWithPhoneOtp(credentials.phone, credentials.otp)
      : await signInWithEmailMockService(credentials);
    const authenticatedUser = credentials.method === "phone"
      ? readRegisteredUsers().find((registeredUser) => registeredUser.phone === credentials.phone)
        ?? (credentials.phone === DEMO_PHONE ? session.user : null)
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
      phone: details.phone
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

  const getRegistrationDetails = useCallback((phone: string) => {
    return readSavedRegistrationDetails().find((details) => details.phone === phone) ?? null;
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, isReady, signIn, sendPhoneOtp, registerUser, getRegistrationDetails, signOut }), [user, isReady, signIn, sendPhoneOtp, registerUser, getRegistrationDetails, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
