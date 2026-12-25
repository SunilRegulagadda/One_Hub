import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import api from "../lib/api";
import getApiErrorMessage from "../lib/apiError";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const restoreStarted = useRef(false);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    setAuthError(null);

    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (error) {
      setUser(null);
      if (error.response?.status !== 401) {
        setAuthError(getApiErrorMessage(error, "Unable to verify your session."));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (restoreStarted.current) {
      return;
    }

    restoreStarted.current = true;
    void refreshSession();
  }, [refreshSession]);

  const register = useCallback(async (details) => {
    const { data } = await api.post("/auth/register", details);
    setAuthError(null);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    setAuthError(null);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      if (error.response?.status !== 401) {
        throw error;
      }
    }

    setAuthError(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, authError, refreshSession, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
