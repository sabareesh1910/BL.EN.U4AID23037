'use client';
import React, { createContext, useContext, useState, useCallback } from 'react';

interface UIContextValue {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const UIContext = createContext<UIContextValue>({
  sidebarOpen: false,
  setSidebarOpen: () => {},
  searchQuery: '',
  setSearchQuery: () => {},
});

export const useUI = () => useContext(UIContext);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <UIContext.Provider value={{ sidebarOpen, setSidebarOpen, searchQuery, setSearchQuery }}>
      {children}
    </UIContext.Provider>
  );
}
