import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_STUDIO_SETTINGS } from '../data/defaultStudioData';

const StudioSettingsContext = createContext(null);

export function StudioSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_STUDIO_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('studio_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!error && data) {
        setSettings({ ...DEFAULT_STUDIO_SETTINGS, ...data });
      }
    } catch (err) {
      console.error('Error loading studio settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <StudioSettingsContext.Provider
      value={{ settings, loading, refreshSettings: fetchSettings }}
    >
      {children}
    </StudioSettingsContext.Provider>
  );
}

export function useStudioSettings() {
  const ctx = useContext(StudioSettingsContext);
  if (!ctx) throw new Error('useStudioSettings must be used within StudioSettingsProvider');
  return ctx;
}
