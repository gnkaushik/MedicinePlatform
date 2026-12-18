import type { Metadata } from "next";
import { EmployerRegistrationForm } from "@/components/auth/employer-registration-form";

export const metadata: Metadata = {
  title: "Edit Employer Details | Medicine Platform",
  description: "Update employer business and verification details."
};

export default function EditEmployerAccountPage() {
  return <div className="mx-auto max-w-7xl">
    <EmployerRegistrationForm isEditing />
  </div>;
}
