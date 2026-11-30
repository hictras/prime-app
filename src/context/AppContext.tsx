'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AvailabilityStatus, Property, User } from '@/types';

export interface NewPropertyInput {
  title: string;
  description: string;
  price: number;
  listing_type: string;
  rent_period: string;
  broker_commission: number;
  availability: AvailabilityStatus;
  muhafaza: string;
  district: string;
  city: string;
  street: string;
  plot_number: string;
  floor: string;
  latitude: number | null;
  longitude: number | null;
  amenities: string[];
  category: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  image_url: string;
  image_key?: string;
  images?: Array<{ url: string; key: string }>;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  properties: Property[];
  loading: boolean;
  loginWithCredentials: (email: string, password: string) => Promise<User>;
  registerUser: (name: string, email: string, password: string, phone?: string) => Promise<User>;
  addBroker: (name: string, email: string, password: string, phone?: string) => Promise<User>;
  logout: () => void;
  refreshData: () => Promise<void>;
  addProperty: (prop: NewPropertyInput) => Promise<void>;
  updateProperty: (
    id: string,
    prop: NewPropertyInput & { removedImageKeys?: string[] }
  ) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  togglePropertyStatus: (id: string) => Promise<void>;
  updateAvailability: (id: string, availability: AvailabilityStatus) => Promise<void>;
  toggleFavorite: (propertyId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavoritesForUser = useCallback(async (userId: string): Promise<string[]> => {
    const res = await fetch(`/api/favorites?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.favorites) ? data.favorites : [];
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [propsRes, usersRes] = await Promise.all([
        fetch('/api/properties?all=true'),
        fetch('/api/users'),
      ]);

      if (propsRes.ok) {
        const propsData = await propsRes.json();
        setProperties(Array.isArray(propsData) ? propsData : []);
      }

      let loadedUsers: User[] = [];
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        if (Array.isArray(usersData)) {
          loadedUsers = usersData.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            phone: u.phone || '',
            favorites: [],
          }));
        }
      }

      const savedSession = localStorage.getItem('re_currentUser');
      if (savedSession) {
        const parsed: User = JSON.parse(savedSession);
        const favs = await loadFavoritesForUser(parsed.id);
        const hydratedUser: User = { ...parsed, favorites: favs };
        setCurrentUser(hydratedUser);
        loadedUsers = loadedUsers.map((u) => (u.id === hydratedUser.id ? hydratedUser : u));
      }

      setUsers(loadedUsers);
    } finally {
      setLoading(false);
    }
  }, [loadFavoritesForUser]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const loginWithCredentials = async (email: string, password: string): Promise<User> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    const loggedInUser: User = data.user;
    setCurrentUser(loggedInUser);
    localStorage.setItem('re_currentUser', JSON.stringify(loggedInUser));
    return loggedInUser;
  };

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    phone = ''
  ): Promise<User> => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, phone }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    const createdUser: User = data.user;
    setCurrentUser(createdUser);
    localStorage.setItem('re_currentUser', JSON.stringify(createdUser));
    setUsers((prev) => [...prev, createdUser]);
    return createdUser;
  };

  const addBroker = async (
    name: string,
    email: string,
    password: string,
    phone = ''
  ): Promise<User> => {
    if (!currentUser || currentUser.role !== 'admin') {
      throw new Error('Only an Admin can add a broker');
    }

    const res = await fetch('/api/brokers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        adminId: currentUser.id,
        name,
        email,
        password,
        phone,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create broker');
    }

    const createdBroker: User = data.broker;
    setUsers((prev) => [...prev, createdBroker]);
    return createdBroker;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('re_currentUser');
    window.location.replace('/login');
  };

  const addProperty = async (newPropData: NewPropertyInput) => {
    if (!currentUser || (currentUser.role !== 'broker' && currentUser.role !== 'admin')) {
      throw new Error('Unauthorized role');
    }

    const res = await fetch('/api/properties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newPropData,
        brokerId: currentUser.id,
        brokerName: currentUser.name,
        role: currentUser.role,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Failed to save property (${res.status})`);
    }

    await refreshData();
  };

  const updateProperty = async (
    id: string,
    updatedData: NewPropertyInput & { removedImageKeys?: string[] }
  ) => {
    if (!currentUser || (currentUser.role !== 'broker' && currentUser.role !== 'admin')) {
      throw new Error('Unauthorized role');
    }

    const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Failed to update property (${res.status})`);
    }

    await refreshData();
  };

  const deleteProperty = async (id: string) => {
    const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProperties((prev) => prev.filter((p) => p.id !== id));
      if (currentUser?.favorites.includes(id)) {
        const updatedUser = {
          ...currentUser,
          favorites: currentUser.favorites.filter((fid) => fid !== id),
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('re_currentUser', JSON.stringify(updatedUser));
      }
    }
  };

  const togglePropertyStatus = async (id: string) => {
    const target = properties.find((p) => p.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Approved' ? 'Pending' : 'Approved';

    const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (res.ok) {
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
      );
    }
  };

  const updateAvailability = async (id: string, availability: AvailabilityStatus) => {
    const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availability }),
    });

    if (res.ok) {
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, availability } : p))
      );
    }
  };

  const toggleFavorite = async (propertyId: string) => {
    if (!currentUser) {
      alert('Please log in to save favorites.');
      return;
    }

    const res = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, propertyId }),
    });

    if (res.ok) {
      const updatedFavs = await loadFavoritesForUser(currentUser.id);
      const updatedUser = { ...currentUser, favorites: updatedFavs };
      setCurrentUser(updatedUser);
      localStorage.setItem('re_currentUser', JSON.stringify(updatedUser));
      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    }
  };

  const deleteUser = async (userId: string) => {
    const res = await fetch(`/api/users?id=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      if (currentUser?.id === userId) {
        logout();
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        properties,
        loading,
        loginWithCredentials,
        registerUser,
        addBroker,
        logout,
        refreshData,
        addProperty,
        updateProperty,
        deleteProperty,
        togglePropertyStatus,
        updateAvailability,
        toggleFavorite,
        deleteUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};