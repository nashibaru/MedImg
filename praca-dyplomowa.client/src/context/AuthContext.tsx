import React, { createContext, useState, useCallback, useEffect } from "react";

type AuthContextType = {
  accessToken: string | null;
  expiresAt: string | null;
  setAccessTokenFromServer: (token: string, expiresAt: string) => void;
  clearAuth: () => void;
};

export const AuthContext = createContext<AuthContextType>({
  accessToken: null,
  expiresAt: null,
  setAccessTokenFromServer: () => {},
  clearAuth: () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [accessToken, setAccessToken] = useState<string | null>(() => {
        return localStorage.getItem('access_token');
    });
    const [expiresAt, setExpiresAt] = useState<string | null>(() => {
        return localStorage.getItem('access_token_expires');
    });

    useEffect(() => {
        if (accessToken && expiresAt) {
            const expiryDate = new Date(expiresAt);
            if (expiryDate < new Date()) {
                console.log("Token expired, clearing...");
                localStorage.removeItem('access_token');
                localStorage.removeItem('access_token_expires');
                setAccessToken(null);
                setExpiresAt(null);
            }
        }
    }, []);

    useEffect(() => {
        console.log("AuthContext - accessToken changed:", accessToken);
        console.log("AuthContext - localStorage access_token:", localStorage.getItem('access_token'));
    }, [accessToken]);

  const setAccessTokenFromServer = useCallback((token: string, exp: string) => {
      localStorage.setItem('access_token', token);
      localStorage.setItem('access_token_expires', exp);
      setAccessToken(token);
      setExpiresAt(exp);
  }, []);

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setExpiresAt(null);
    fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  }, []);

  return (
    <AuthContext.Provider value={{ accessToken, expiresAt, setAccessTokenFromServer, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
};