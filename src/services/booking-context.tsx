"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { RegistrationDetails } from "@/auth/types";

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

type EmployerContact = { name: string; email: string; phone?: string };

type HealthcareBookingValue = {
  labBooking: LabBookingDraft;
  labConfirmation: LabBooking | null;
  selectLabTest: (testId: string) => void;
  startEmployerPatientBooking: (patient: RegistrationDetails, employer: EmployerContact) => void;
  updateLabBooking: (updates: Partial<LabBookingDraft>) => void;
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

const HealthcareBookingContext = createContext<HealthcareBookingValue | null>(null);

function reference() {
  return `LAB-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function HealthcareBookingProvider({ children }: { children: ReactNode }) {
  const [labBooking, setLabBooking] = useState(blankLabBooking);
  const [labConfirmation, setLabConfirmation] = useState<LabBooking | null>(null);

  const selectLabTest = useCallback((testId: string) => {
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
  }, []);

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

  const confirmLabBooking = useCallback(() => {
    if (!labBooking.testId || !labBooking.date || !labBooking.time || !labBooking.patientName || !labBooking.phone || !labBooking.address || !labBooking.city || !labBooking.postalCode || (labBooking.initiatedByEmployer && !labBooking.patientPhoneVerified)) return null;
    const booking = { ...labBooking, id: reference(), bookedAt: new Date().toISOString() };
    setLabConfirmation(booking);
    return booking;
  }, [labBooking]);

  const value = useMemo(() => ({
    labBooking,
    labConfirmation,
    selectLabTest,
    startEmployerPatientBooking,
    updateLabBooking,
    confirmLabBooking
  }), [labBooking, labConfirmation, selectLabTest, startEmployerPatientBooking, updateLabBooking, confirmLabBooking]);

  return <HealthcareBookingContext.Provider value={value}>{children}</HealthcareBookingContext.Provider>;
}

export function useHealthcareBooking() {
  const context = useContext(HealthcareBookingContext);
  if (!context) throw new Error("useHealthcareBooking must be used within HealthcareBookingProvider");
  return context;
}
