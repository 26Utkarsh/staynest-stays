import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { apiRequest } from '../api/client';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  toggleWishlist: (listingId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ user: User | null }>('/api/auth/session')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const res = await apiRequest<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(res.user);
  }

  async function register(name: string, email: string, password: string) {
    const res = await apiRequest<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setUser(res.user);
  }

  async function logout() {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }

  async function toggleWishlist(listingId: string) {
    if (!user) return;
    const currentWishlist = user.wishlist || [];
    const isWishlisted = currentWishlist.includes(listingId);
    const updated = isWishlisted
      ? currentWishlist.filter((id) => id !== listingId)
      : [...currentWishlist, listingId];

    // Optimistic update
    setUser({ ...user, wishlist: updated });

    try {
      const res = await apiRequest<{ wishlist: string[] }>(`/api/auth/wishlist/${listingId}`, {
        method: 'POST',
      });
      setUser((prev) => (prev ? { ...prev, wishlist: res.wishlist } : prev));
    } catch (err) {
      // Rollback optimistic update on error
      setUser((prev) => (prev ? { ...prev, wishlist: currentWishlist } : prev));
      throw err;
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, toggleWishlist }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
