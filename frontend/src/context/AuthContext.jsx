import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' | 'register'
  const [authSuccessCallback, setAuthSuccessCallback] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('corollary_token');
    if (token) {
      api.getMe()
        .then((data) => {
          if (data && data.user) {
            setUser(data.user);
          } else {
            localStorage.removeItem('corollary_token');
          }
        })
        .catch(() => {
          localStorage.removeItem('corollary_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    if (res.token && res.user) {
      localStorage.setItem('corollary_token', res.token);
      setUser(res.user);
      setIsAuthModalOpen(false);


      if (authSuccessCallback) {
        authSuccessCallback(res.user);
        setAuthSuccessCallback(null);
      }
      return { success: true };
    }
    return { success: false, error: res.error || 'Login failed' };
  };

  const register = async (name, email, password) => {
    const res = await api.register(name, email, password);
    if (res.token && res.user) {
      localStorage.setItem('corollary_token', res.token);
      setUser(res.user);
      setIsAuthModalOpen(false);


      if (authSuccessCallback) {
        authSuccessCallback(res.user);
        setAuthSuccessCallback(null);
      }
      return { success: true };
    }
    return { success: false, error: res.error || 'Registration failed' };
  };

  const logout = () => {
    localStorage.removeItem('corollary_token');
    setUser(null);
  };

  const openAuthModal = (mode = 'login', callback = null) => {
    setAuthModalMode(mode);
    setAuthSuccessCallback(() => callback);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthSuccessCallback(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
