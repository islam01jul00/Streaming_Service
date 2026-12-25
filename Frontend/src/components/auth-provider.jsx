import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthContext } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { SESSION_EXPIRED_EVENT } from "@/lib/api";
import { refreshSocketUser } from "@/lib/socket";
import { readStored, removeStored, store } from "@/lib/storage";

// The token only holds the id and email, so the rest of the profile is kept
// alongside it to survive a reload.
const readStoredUser = () => {
  const token = readStored("token");
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const stored = JSON.parse(readStored("user"));
    return stored?.id === payload.id ? { ...payload, ...stored } : payload;
  } catch {
    removeStored("token");
    removeStored("user");
    return null;
  }
};

export function AuthProvider({ children }) {
  const { t } = useI18n();
  const [user, setUser] = useState(readStoredUser);

  const login = (token, newUser) => {
    store("user", JSON.stringify(newUser));
    store("token", token);
    refreshSocketUser();
    setUser(newUser);
  };

  const logout = useCallback(() => {
    removeStored("token");
    removeStored("user");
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
    store("user", JSON.stringify(next));
    setUser(next);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
