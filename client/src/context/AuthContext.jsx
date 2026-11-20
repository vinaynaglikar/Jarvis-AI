import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

const GUEST_USER = {
  id: 'guest_user_default',
  name: 'Commander (Guest)',
  email: 'guest@jarvis.local',
  isGuest: true
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(GUEST_USER);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkLoggedInUser();
  }, []);

  const checkLoggedInUser = async () => {
    const token = localStorage.getItem('jarvis_token');
    try {
      const data = await api.getMe();
      if (data.user) {
        setUser(data.user);
      } else {
        setUser(GUEST_USER);
      }
    } catch (err) {
      console.warn('Auth session check fallback to guest:', err.message);
      setUser(GUEST_USER);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const data = await api.login(email, password);
      localStorage.setItem('jarvis_token', data.token);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const register = async (name, email, password) => {
    setError(null);
    try {
      const data = await api.register(name, email, password);
      localStorage.setItem('jarvis_token', data.token);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('jarvis_token');
    setUser(GUEST_USER);
  };

  const updateUserProfile = async (updates) => {
    try {
      const data = await api.updateProfile(updates);
      setUser(data.user);
      return data.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
