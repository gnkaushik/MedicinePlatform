"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/auth/auth-context";
import { normalizePhoneInput } from "@/auth/service";
import type { AuthUser, RegistrationDetails } from "@/auth/types";

export type LabBookingDraft = {
  testId: string;
  date: string;
  time: string;
  collectionMethod: "home" | "center";
  patientName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  initiatedByEmployer: boolean;
  employerName: string;
  employerEmail: string;
  employerPhone: string;
  patientPhoneVerified: boolean;
};

export type LabBooking = LabBookingDraft & { id: string; bookedAt: string };
export type LabBookingHistory = Pick<LabBooking, "id" | "testId" | "bookedAt">;

type EmployerContact = { name: string; email: string; phone?: string };

type HealthcareBookingValue = {
  labBooking: LabBookingDraft;
  labConfirmation: LabBooking | null;
  selectLabTest: (testId: string) => void;
  startEmployerPatientBooking: (patient: RegistrationDetails, employer: EmployerContact) => void;
  updateLabBooking: (updates: Partial<LabBookingDraft>) => void;
  getRecentLabBookings: () => LabBookingHistory[];
  getRecentLabTestIds: () => string[];
  confirmLabBooking: () => LabBooking | null;
};

const blankLabBooking: LabBookingDraft = {
  testId: "",
  date: "",
  time: "",
  collectionMethod: "home",
  patientName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  initiatedByEmployer: false,
  employerName: "",
  employerEmail: "",
  employerPhone: "",
  patientPhoneVerified: false
};

const LAB_BOOKING_HISTORY_KEY = "medicine-platform-lab-booking-history";
const RECENT_LAB_TESTS_KEY = "medicine-platform-recent-lab-tests";
const HealthcareBookingContext = createContext<HealthcareBookingValue | null>(null);

function scopedKey(key: string, userId: string) {
  return `${key}:${encodeURIComponent(userId)}`;
}

function userHistoryId(user: AuthUser) {
  return user.role === "employer" || !user.phone ? user.id : normalizePhoneInput(user.phone);
}

function readBookingHistory(key: string): LabBookingHistory[] {
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) return [];
    const savedBookings: unknown = JSON.parse(stored);
    if (!Array.isArray(savedBookings)) throw new Error("Saved lab booking history is not a list.");
    const bookings = savedBookings.filter((booking): booking is LabBookingHistory =>
      typeof booking === "object"
      && booking !== null
      && "id" in booking
      && typeof booking.id === "string"
      && "testId" in booking
      && typeof booking.testId === "string"
      && "bookedAt" in booking
      && typeof booking.bookedAt === "string"
    ).map(({ id, testId, bookedAt }) => ({ id, testId, bookedAt }));
    if (JSON.stringify(savedBookings) !== JSON.stringify(bookings)) {
      window.localStorage.setItem(key, JSON.stringify(bookings));
    }
    return bookings;
  } catch (error) {
    console.error("Unable to read saved lab booking history", error);
    return [];
  }
}

function readRecentTestIds(key: string): string[] {
  try {
    const stored = window.localStorage.getItem(key);
    if (!stored) return [];
    const testIds: unknown = JSON.parse(stored);
    if (!Array.isArray(testIds) || testIds.some((testId) => typeof testId !== "string")) {
      throw new Error("Saved recent lab tests are invalid.");
    }
    return testIds;
  } catch (error) {
    console.error("Unable to read recently viewed lab tests", error);
    return [];
  }
}

function reference() {
  return `LAB-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function HealthcareBookingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [labBooking, setLabBooking] = useState(blankLabBooking);
  const [labConfirmation, setLabConfirmation] = useState<LabBooking | null>(null);

  const recordRecentLabTest = useCallback((testId: string) => {
    if (!user || !testId) return;
    const key = scopedKey(RECENT_LAB_TESTS_KEY, userHistoryId(user));
    const recentTestIds = readRecentTestIds(key).filter((recentId) => recentId !== testId);
    try {
      window.localStorage.setItem(key, JSON.stringify([testId, ...recentTestIds].slice(0, 5)));
    } catch (error) {
      console.error("Unable to save recently viewed lab tests", error);
    }
  }, [user]);

  const selectLabTest = useCallback((testId: string) => {
    recordRecentLabTest(testId);
    setLabBooking((current) => {
      if (current.testId === testId) return current;
      if (!current.initiatedByEmployer) return { ...blankLabBooking, testId };
      return {
        ...blankLabBooking,
        testId,
        patientName: current.patientName,
        email: current.email,
        phone: current.phone,
        address: current.address,
        city: current.city,
        postalCode: current.postalCode,
        initiatedByEmployer: true,
        employerName: current.employerName,
        employerEmail: current.employerEmail,
        employerPhone: current.employerPhone
      };
    });
    setLabConfirmation(null);
  }, [recordRecentLabTest]);

  const startEmployerPatientBooking = useCallback((patient: RegistrationDetails, employer: EmployerContact) => {
    setLabBooking({
      ...blankLabBooking,
      patientName: [patient.name, patient.surname].filter(Boolean).join(" "),
      email: patient.email,
      phone: patient.phone,
      address: [patient.address, patient.addressLine2].filter(Boolean).join(", "),
      city: patient.city,
      postalCode: patient.postalCode,
      initiatedByEmployer: true,
      employerName: employer.name,
      employerEmail: employer.email,
      employerPhone: employer.phone ?? ""
    });
    setLabConfirmation(null);
  }, []);

  const updateLabBooking = useCallback((updates: Partial<LabBookingDraft>) => {
    setLabBooking((current) => ({ ...current, ...updates }));
  }, []);

  const getRecentLabBookings = useCallback(() => {
    return user ? readBookingHistory(scopedKey(LAB_BOOKING_HISTORY_KEY, userHistoryId(user))) : [];
  }, [user]);

  const getRecentLabTestIds = useCallback(() => {
    return user ? readRecentTestIds(scopedKey(RECENT_LAB_TESTS_KEY, userHistoryId(user))) : [];
  }, [user]);

  const confirmLabBooking = useCallback(() => {
    if (!labBooking.testId || !labBooking.date || !labBooking.time || !labBooking.patientName || !labBooking.phone || !labBooking.address || !labBooking.city || !labBooking.postalCode || (labBooking.initiatedByEmployer && !labBooking.patientPhoneVerified)) return null;
    if (!user) throw new Error("Sign in before confirming a lab booking.");

    const booking = { ...labBooking, id: reference(), bookedAt: new Date().toISOString() };
    const historyUserIds = new Set([userHistoryId(user)]);
    if (labBooking.initiatedByEmployer) historyUserIds.add(normalizePhoneInput(labBooking.phone));
    try {
      historyUserIds.forEach((userId) => {
        const key = scopedKey(LAB_BOOKING_HISTORY_KEY, userId);
        const history = readBookingHistory(key);
        const historyEntry: LabBookingHistory = {
          id: booking.id,
          testId: booking.testId,
          bookedAt: booking.bookedAt
        };
        window.localStorage.setItem(key, JSON.stringify([historyEntry, ...history.filter((saved) => saved.id !== booking.id)].slice(0, 10)));
      });
    } catch (error) {
      console.error("Unable to save confirmed lab booking history", error);
      throw new Error("The booking could not be saved to history. Please try again.");
    }
    setLabConfirmation(booking);
    return booking;
  }, [labBooking, user]);

  const value = useMemo(() => ({
    labBooking,
    labConfirmation,
    selectLabTest,
    startEmployerPatientBooking,
    updateLabBooking,
    getRecentLabBookings,
    getRecentLabTestIds,
    confirmLabBooking
  }), [labBooking, labConfirmation, selectLabTest, startEmployerPatientBooking, updateLabBooking, getRecentLabBookings, getRecentLabTestIds, confirmLabBooking]);

  return <HealthcareBookingContext.Provider value={value}>{children}</HealthcareBookingContext.Provider>;
}

export function useHealthcareBooking() {
  const context = useContext(HealthcareBookingContext);
  if (!context) throw new Error("useHealthcareBooking must be used within HealthcareBookingProvider");
  return context;
}
