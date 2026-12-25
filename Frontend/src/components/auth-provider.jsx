import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";
import { SESSION_EXPIRED_EVENT } from "@/lib/api";
import { refreshSocketUser } from "@/lib/socket";

const AuthContext = createContext();

// The token only holds the id and email, so the rest of the profile is kept
// alongside it to survive a reload.
const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      try {
        // Decode token to get user info (simple base64 decode of payload)
        const payload = JSON.parse(atob(token.split(".")[1]));
        const stored = readStoredUser();
        setUser(
          stored?.id === payload.id ? { ...payload, ...stored } : payload,
        );
        localStorage.setItem("token", token);
      } catch (error) {
        console.error("Invalid token", error);
        logout();
      }
    } else {
      localStorage.removeItem("token");
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  const login = (newToken, newUser) => {
    localStorage.setItem("user", JSON.stringify(newUser));
    localStorage.setItem("token", newToken);
    refreshSocketUser();
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    refreshSocketUser();
  };

  useEffect(() => {
    const handleSessionExpired = () => {
      logout();
      toast.error("Your session has expired. Please sign in again.");
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  const updateUser = (userData) => {
    const next = { ...user, ...userData };
    localStorage.setItem("user", JSON.stringify(next));
    setUser(next);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, updateUser, loading }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
