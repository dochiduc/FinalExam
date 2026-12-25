import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem('wc_mobile_token'),
          AsyncStorage.getItem('wc_mobile_user'),
        ]);
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch (err) {
        console.warn('Không thể tải phiên đăng nhập:', err);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const persistSession = async (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    await AsyncStorage.setItem('wc_mobile_token', newToken);
    await AsyncStorage.setItem('wc_mobile_user', JSON.stringify(userData));
  };

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    await persistSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    await persistSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const refreshProfile = async () => {
    const res = await authService.getProfile();
    if (res.data?.user) {
      setUser(res.data.user);
      await AsyncStorage.setItem('wc_mobile_user', JSON.stringify(res.data.user));
    }
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove(['wc_mobile_token', 'wc_mobile_user']);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        booting,
        login,
        register,
        logout,
        refreshProfile,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
