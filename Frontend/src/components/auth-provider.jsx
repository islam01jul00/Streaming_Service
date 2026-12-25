import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";
import { SESSION_EXPIRED_EVENT } from "@/lib/api";

const AuthContext = createContext();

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
        setUser(payload);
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
    setToken(newToken);
    setUser(newUser); // Ideally the token has the user data, but we can also pass it explicitly if needed
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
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
    setUser((prev) => ({ ...prev, ...userData }));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, updateUser, loading }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
