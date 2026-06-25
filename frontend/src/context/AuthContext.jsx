import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Set auth header helper
  const setAuthHeader = useCallback((sessionToken) => {
    if (sessionToken) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${sessionToken}`;
    } else {
      delete apiClient.defaults.headers.common['Authorization'];
    }
  }, []);

  // Fetch current user details
  const fetchMe = useCallback(async (sessionToken) => {
    setAuthHeader(sessionToken);
    try {
      const res = await apiClient.get('/auth/me');
      setUser(res.data.data.user);
    } catch (err) {
      console.warn('[Auth] Token verification failed:', err.message);
      // Clear invalid credentials
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      setAuthHeader(null);
    } finally {
      setLoading(false);
    }
  }, [setAuthHeader]);

  // Check auth state on load
  useEffect(() => {
    if (token) {
      fetchMe(token);
    } else {
      setLoading(false);
    }
  }, [token, fetchMe]);

  // Login handler
  const login = async (username, password) => {
    const res = await apiClient.post('/auth/login', { username, password });
    const { token: sessionToken, user: userProfile } = res.data.data;
    
    localStorage.setItem('token', sessionToken);
    setToken(sessionToken);
    setUser(userProfile);
    setAuthHeader(sessionToken);
    return res.data;
  };

  // Register handler
  const register = async (username, password) => {
    const res = await apiClient.post('/auth/register', { username, password });
    const { token: sessionToken, user: userProfile } = res.data.data;
    
    localStorage.setItem('token', sessionToken);
    setToken(sessionToken);
    setUser(userProfile);
    setAuthHeader(sessionToken);
    return res.data;
  };

  // Logout handler
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setAuthHeader(null);
  }, [setAuthHeader]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
export default AuthContext;
