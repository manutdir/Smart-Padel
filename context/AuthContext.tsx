import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  phoneNumber: string | null;
  requestOtp: (phone: string) => Promise<boolean>;
  verifyOtp: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = 'auth_token';
const PHONE_KEY = 'auth_phone';

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }
  return SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }
  return SecureStore.deleteItemAsync(key);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = await getItem(TOKEN_KEY);
        const phone = await getItem(PHONE_KEY);
        if (token) {
          setIsAuthenticated(true);
          setPhoneNumber(phone);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const requestOtp = async (phone: string): Promise<boolean> => {
    // TODO: Replace with real API call to your backend
    // Example: const response = await fetch('https://api.example.com/otp/request', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ phone }),
    // });
    setPhoneNumber(phone);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    return true;
  };

  const verifyOtp = async (code: string): Promise<boolean> => {
    // TODO: Replace with real API call to your backend
    // Example: const response = await fetch('https://api.example.com/otp/verify', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ phone: phoneNumber, code }),
    // });
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Simulated verification: accept any 6-digit code
    if (code.length === 6) {
      const token = 'simulated_jwt_token_' + Date.now();
      await setItem(TOKEN_KEY, token);
      if (phoneNumber) {
        await setItem(PHONE_KEY, phoneNumber);
      }
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await deleteItem(TOKEN_KEY);
    await deleteItem(PHONE_KEY);
    setIsAuthenticated(false);
    setPhoneNumber(null);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isLoading, phoneNumber, requestOtp, verifyOtp, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
