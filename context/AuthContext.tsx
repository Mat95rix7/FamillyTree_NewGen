"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { UserRole } from "@/types";

export interface RegisterResult {
  success: boolean;
  error?: string;
}

export interface AuthContextValue {
  isConnected: boolean;
  role: UserRole;
  username: string | null;
  isActive: boolean | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    username: string
  ) => Promise<RegisterResult>;
  logout: () => Promise<void>;
}

interface AuthUserResponse {
  user?: {
    email?: string | null;
  } | null;
  profile?: {
    role?: string | null;
    username?: string | null;
    isActive?: boolean | null;
  } | null;
}

interface AuthErrorResponse {
  error?: string;
  message?: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [role, setRole] = useState<UserRole>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const resetAuthState = useCallback(() => {
    setIsConnected(false);
    setRole(null);
    setUsername(null);
    setIsActive(null);
  }, []);

  // 🔹 Récupération de l'utilisateur et du profil
  const fetchUserProfile = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch("/api/auth/user", { cache: "no-store" });
      if (!res.ok) {
        resetAuthState();
        return;
      }

      const data: AuthUserResponse = await res.json();
      if (data?.user) {
        setIsConnected(true);
        setRole(data.profile?.role === "admin" ? "admin" : "user");
        setUsername(
          data.profile?.username ||
            data.user.email?.split("@")[0] ||
            null
        );
        setIsActive(data.profile?.isActive ?? false);
      } else {
        resetAuthState();
      }
    } catch (err) {
      console.error("Erreur récupération profil:", err);
      resetAuthState();
    } finally {
      setIsLoading(false);
    }
  }, [resetAuthState]);

  useEffect(() => {
    // Charge le profil utilisateur au montage du provider.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUserProfile();
  }, [fetchUserProfile]);

  // 🔹 Login
  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "login", email, password }),
        });
        if (!res.ok) return false;
        await fetchUserProfile();
        return true;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchUserProfile]
  );

  // 🔹 Register
  const register = useCallback(
    async (
      email: string,
      password: string,
      username: string
    ): Promise<RegisterResult> => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "register", email, password, username }),
        });
        if (res.ok) {
          await fetchUserProfile();
          return { success: true };
        }
        const body = (await res
          .json()
          .catch(() => ({}))) as AuthErrorResponse;
        return { success: false, error: body.error ?? body.message };
      } finally {
        setIsLoading(false);
      }
    },
    [fetchUserProfile]
  );

  // 🔹 Logout
  const logout = useCallback(async (): Promise<void> => {
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } finally {
      resetAuthState();
    }
  }, [resetAuthState]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isConnected,
      role,
      username,
      isActive,
      isLoading,
      login,
      register,
      logout,
    }),
    [isConnected, role, username, isActive, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
