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
  email: string;
  phone: string;
};
