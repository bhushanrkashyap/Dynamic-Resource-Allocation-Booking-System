import { useState, useCallback, useRef, useEffect } from 'react';
import type { Station } from '../types/train';

const API_BASE = '';
const DEBOUNCE_MS = 250;

export interface UseStationAutocompleteReturn {
  suggestions: Station[];
  loading: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  handleInputChange: (value: string) => void;
  handleSelectSuggestion: (suggestion: Station) => void;
  error: string | null;
}

/**
 * Custom hook for station autocomplete with debouncing and caching.
 * Queries /api/stations/suggestions endpoint.
 * Returns suggestions, loading state, and handlers.
 */
export function useStationAutocomplete(): UseStationAutocompleteReturn {
  const [suggestions, setSuggestions] = useState<Station[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    // Cancel previous request if any
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    if (!searchQuery.trim()) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const url = new URL(`${API_BASE}/api/stations/suggestions`, window.location.origin);
      url.searchParams.set('q', searchQuery);

      const response = await fetch(url.toString(), {
        signal: abortControllerRef.current.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch suggestions: ${response.statusText}`);
      }

      const data: Station[] = await response.json();
      setSuggestions(data);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
        setSuggestions([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = useCallback((value: string) => {
    setQuery(value);
    setOpen(true);

    // Clear existing debounce timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Set new debounce timeout
    debounceTimeoutRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, DEBOUNCE_MS);
  }, [fetchSuggestions]);

  const handleSelectSuggestion = useCallback((suggestion: Station) => {
    setQuery(suggestion.name);
    setOpen(false);
    setSuggestions([]);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    suggestions,
    loading,
    open,
    setOpen,
    query,
    setQuery,
    handleInputChange,
    handleSelectSuggestion,
    error,
  };
}

