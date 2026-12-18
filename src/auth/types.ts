export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role?: "customer" | "employer";
};

export type SignInCredentials =
  | {
      method: "phone";
      phone: string;
      otp: string;
      rememberMe: boolean;
      role?: "customer" | "employer";
    }
  | {
      method: "email";
      email: string;
      password: string;
      rememberMe: boolean;
      role?: "customer" | "employer";
    };

export type AuthSession = {
  user: AuthUser;
};

export type RegistrationDetails = {
  name: string;
  surname: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  heightFeet: string;
  heightInches: string;
  weightKg: string;
  maritalStatus: string;
  address: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  emergencyFirstName: string;
  emergencyLastName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  takingMedications: string;
  hasAllergies: string;
};

export type EmployerRegistrationDetails = {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
  businessName: string;
  businessType: string;
  address: string;
  addressLine2: string;
  addressLine3: string;
  city: string;
  state: string;
  postalCode: string;
  aadhaar: string;
  pan: string;
  drivingLicence: string;
};
