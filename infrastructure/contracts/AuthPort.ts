export interface AuthSessionIdentity {
  id: string;
  email: string | null;
}

export type AuthSessionUser = AuthSessionIdentity;

export interface SignUpResult {
  needsEmailConfirmation: boolean;
}

export interface AuthPort {
  resolveIdentity(request?: Request): Promise<AuthSessionIdentity | null>;
  signInWithPassword(email: string, password: string): Promise<AuthSessionUser>;
  signUp(
    email: string,
    password: string,
    username: string
  ): Promise<SignUpResult>;
  signOut(): Promise<void>;
}