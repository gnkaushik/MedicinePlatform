export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
};

export type SignInCredentials =
  | {
      method: "phone";
      phone: string;
      otp: string;
      rememberMe: boolean;
    }
  | {
      method: "email";
      email: string;
      password: string;
      rememberMe: boolean;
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
