import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const token = window.localStorage.getItem('pastel_jwt_token');
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await api.get('/auth/me');
      const fetchedUser = res.data.data.user;
      setUser(fetchedUser);
      window.localStorage.setItem('pastel_user', JSON.stringify(fetchedUser));
    } catch (err) {
      window.localStorage.removeItem('pastel_jwt_token');
      window.localStorage.removeItem('pastel_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedInUser } = res.data.data;
    window.localStorage.setItem('pastel_jwt_token', token);
    window.localStorage.setItem('pastel_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (username, email, password) => {
    const res = await api.post('/auth/register', { username, email, password });
    const { token, user: newUser } = res.data.data;
    window.localStorage.setItem('pastel_jwt_token', token);
    window.localStorage.setItem('pastel_user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  };

  const updateBalance = (newBalance) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, balance: Number(newBalance) };
      window.localStorage.setItem('pastel_user', JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    window.localStorage.removeItem('pastel_jwt_token');
    window.localStorage.removeItem('pastel_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile,
        updateBalance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
