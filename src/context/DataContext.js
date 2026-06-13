/**
 * Data Context — loads and exposes XLSX data app-wide
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadAllData } from '../services/dataLoader';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, setState] = useState({
    loading: true,
    progress: 0,
    progressMessage: 'Initializing...',
    error: null,
    phase1: [],
    phase2: [],
    finalphase: [],
    supportedCodes: new Set(),
    indexes: { phase1: {}, phase2: {}, finalphase: {} },
    colleges: [],
    branches: [],
    stats: null,
  });

  useEffect(() => {
    initData();
  }, []);

  const initData = async () => {
    try {
      setState(s => ({ ...s, loading: true, error: null }));
      const data = await loadAllData((message, progress) => {
        setState(s => ({ ...s, progressMessage: message, progress }));
      });
      setState(s => ({
        ...s,
        loading: false,
        progress: 100,
        ...data,
      }));
    } catch (err) {
      console.error('[DataContext] Load error:', err);
      setState(s => ({
        ...s,
        loading: false,
        error: err.message || 'Failed to load data',
      }));
    }
  };

  const reload = () => initData();

  return (
    <DataContext.Provider value={{ ...state, reload }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
