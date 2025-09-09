// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const decodeAndSetUser = (token) => {
    const decoded = jwtDecode(token);
    setUser({
      id: decoded.id || decoded.userId,
      email: decoded.sub,
      roles: Array.isArray(decoded.role) ? decoded.role : [decoded.role],
      token,
      isAdmin: Array.isArray(decoded.role)
        ? decoded.role.includes("ROLE_ADMIN")
        : decoded.role === "ROLE_ADMIN",
      isUser: Array.isArray(decoded.role)
        ? decoded.role.includes("ROLE_USER")
        : decoded.role === "ROLE_USER",
    });
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        decodeAndSetUser(token);
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      }
    }
  }, []);

  const login = (token) => {
    localStorage.setItem("token", token);
    const decoded = jwtDecode(token);
    setUser({
      id: decoded.id || decoded.userId,
      email: decoded.sub,
      roles: Array.isArray(decoded.role) ? decoded.role : [decoded.role],
      token,
      isAdmin: Array.isArray(decoded.role)
        ? decoded.role.includes("ROLE_ADMIN")
        : decoded.role === "ROLE_ADMIN",
      isUser: Array.isArray(decoded.role)
        ? decoded.role.includes("ROLE_USER")
        : decoded.role === "ROLE_USER",
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const getToken = () => localStorage.getItem("token");

  return (
    <AuthContext.Provider value={{ user, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
};
