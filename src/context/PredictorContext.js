/**
 * Predictor Context — manages predictor form state and web options
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PredictorContext = createContext(null);

const DEFAULT_STATE = {
  rank: '',
  category: 'OC',
  gender: 'BOYS',
  webOptions: [],
};

export function PredictorProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state on mount
  useEffect(() => {
    async function loadPersistedState() {
      try {
        const saved = await AsyncStorage.getItem('@predictor_state');
        if (saved) {
          const parsed = JSON.parse(saved);
          setState({
            rank: parsed.rank || '',
            category: parsed.category || 'OC',
            gender: parsed.gender || 'BOYS',
            webOptions: parsed.webOptions || [],
          });
        }
      } catch (err) {
        console.warn('[PredictorContext] Failed to load persisted state:', err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadPersistedState();
  }, []);

  // Save state when it changes (only after loading is complete)
  useEffect(() => {
    if (!isLoaded) return;
    async function savePersistedState() {
      try {
        await AsyncStorage.setItem('@predictor_state', JSON.stringify({
          rank: state.rank,
          category: state.category,
          gender: state.gender,
          webOptions: state.webOptions,
        }));
      } catch (err) {
        console.warn('[PredictorContext] Failed to save state:', err);
      }
    }
    savePersistedState();
  }, [state.rank, state.category, state.gender, state.webOptions, isLoaded]);

  const setRank = useCallback((rank) => {
    setState(s => ({ ...s, rank }));
  }, []);

  const setCategory = useCallback((category) => {
    setState(s => ({ ...s, category }));
  }, []);

  const setGender = useCallback((gender) => {
    setState(s => ({ ...s, gender }));
  }, []);

  const addWebOption = useCallback((option) => {
    setState(s => {
      // Prevent duplicates
      const exists = s.webOptions.some(
        o => o.instCode === option.instCode && o.branchCode === option.branchCode
      );
      if (exists) return s;
      return {
        ...s,
        webOptions: [
          ...s.webOptions,
          { ...option, id: `${option.instCode}__${option.branchCode}__${Date.now()}` },
        ],
      };
    });
  }, []);

  const removeWebOption = useCallback((id) => {
    setState(s => ({
      ...s,
      webOptions: s.webOptions.filter(o => o.id !== id),
    }));
  }, []);

  const reorderWebOptions = useCallback((newOrder) => {
    setState(s => ({ ...s, webOptions: newOrder }));
  }, []);

  const clearWebOptions = useCallback(() => {
    setState(s => ({ ...s, webOptions: [] }));
  }, []);

  const resetAll = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return (
    <PredictorContext.Provider value={{
      ...state,
      setRank,
      setCategory,
      setGender,
      addWebOption,
      removeWebOption,
      reorderWebOptions,
      clearWebOptions,
      resetAll,
    }}>
      {children}
    </PredictorContext.Provider>
  );
}

export function usePredictor() {
  const ctx = useContext(PredictorContext);
  if (!ctx) throw new Error('usePredictor must be used within PredictorProvider');
  return ctx;
}
