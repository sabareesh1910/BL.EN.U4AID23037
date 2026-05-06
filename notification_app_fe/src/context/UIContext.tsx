'use client';
import React, { createContext, useContext, useState, useCallback } from 'react';
import { createClientLogger } from '../../../logging_middleware/src/client';

const logger = createClientLogger('state');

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

  const handleSidebarOpen = useCallback((open: boolean) => {
    logger.info('Sidebar state changed', { open });
    setSidebarOpen(open);
  }, []);

  const handleSearchQuery = useCallback((query: string) => {
    logger.debug('Search query updated', { query });
    setSearchQuery(query);
  }, []);

  return (
    <UIContext.Provider value={{ sidebarOpen, setSidebarOpen: handleSidebarOpen, searchQuery, setSearchQuery: handleSearchQuery }}>
      {children}
    </UIContext.Provider>
  );
}
