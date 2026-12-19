"use client";
import { createContext, ReactNode, useContext, useEffect } from "react";
import { useAuthStore } from "@/store/slices/auth.slice";
import { User } from "@/models/user.model";
import { useMe } from "@/hooks/queries/auth/useMe";
import { useCategory } from "@/hooks/queries/category/useCategory";
import { ICategory } from "@/api/types/category";
import { useLanguageStore } from "@/store/slices/language.slice";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  categories?: ICategory[];
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const userQuery = useMe(isAuthenticated);
  const { data: categories } = useCategory();
  const locale = useLanguageStore((s) => s.locale);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return (
    <AuthContext.Provider
      value={{
        user,
        categories,
        isAuthenticated,
        isLoading: userQuery.isLoading,
        signOut: () => {
          logout();
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
