import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const TIER_ORDER = { Silver: 1, Gold: 2, Royal: 3 };

export function useServices({ includeInactive = false } = {}) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchServices = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setServices([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      let query = supabase
        .from('services')
        .select('*, packages(*)')
        .order('display_order', { ascending: true });

      if (!includeInactive) {
        query = query.eq('is_active', true);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;

      const sorted = (data || []).map((svc) => ({
        ...svc,
        packages: (svc.packages || [])
          .filter((p) => (includeInactive ? true : p.is_active))
          .sort((a, b) => (TIER_ORDER[a.tier] || 99) - (TIER_ORDER[b.tier] || 99)),
      }));

      setServices(sorted);
    } catch (err) {
      console.error('Error loading services:', err);
      setError(err.message || 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  }, [includeInactive]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return { services, loading, error, refreshServices: fetchServices };
}
