import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthContext } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { SESSION_EXPIRED_EVENT } from "@/lib/api";
import { refreshSocketUser } from "@/lib/socket";

// The token only holds the id and email, so the rest of the profile is kept
// alongside it to survive a reload.
const readStoredUser = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const stored = JSON.parse(localStorage.getItem("user"));
    return stored?.id === payload.id ? { ...payload, ...stored } : payload;
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  }
};

export function AuthProvider({ children }) {
  const { t } = useI18n();
  const [user, setUser] = useState(readStoredUser);

  const login = (token, newUser) => {
    localStorage.setItem("user", JSON.stringify(newUser));
    localStorage.setItem("token", token);
    refreshSocketUser();
    setUser(newUser);
  };

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    refreshSocketUser();
    setUser(null);
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      logout();
      toast.error(t("sessionExpired"));
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [logout, t]);

  const updateUser = (userData) => {
    const next = { ...user, ...userData };
    localStorage.setItem("user", JSON.stringify(next));
    setUser(next);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
