import { useRef, useEffect, useState } from 'react';
import { cn } from '../../utils/classNames';
import { useStationAutocomplete } from '../../hooks/useStationAutocomplete';
import type { Station } from '../../types/train';
import { useFieldMetadata } from './form-field';

export interface StationAutocompleteProps {
  value: string;
  onChange: (value: string, station?: Station) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

const inputBase =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 ' +
  'placeholder-slate-500 transition-shadow focus:border-blue-600 focus:ring-2 focus:ring-blue-200';

/**
 * Station autocomplete dropdown component.
 * Provides real-time suggestions as user types.
 * Debounces requests and handles keyboard navigation.
 */
export function StationAutocomplete({
  value,
  onChange,
  placeholder = 'Enter station name',
  error,
  disabled = false,
  icon,
}: StationAutocompleteProps) {
  const field = useFieldMetadata();
  const {
    suggestions,
    loading,
    open,
    setOpen,
    query,
    setQuery,
    handleInputChange,
    handleSelectSuggestion,
    error: suggestionError,
  } = useStationAutocomplete();

  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasError = !!(field?.invalid || error);

  // Sync external value with internal query
  useEffect(() => {
    setQuery(value);
  }, [value, setQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) {
      if (e.key === 'ArrowDown' && suggestions.length > 0) {
        setOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0,
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1,
        );
        break;
      case 'Enter':
        if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
          e.preventDefault();
          const selected = suggestions[highlightedIndex];
          handleSelectSuggestion(selected);
          onChange(selected.name, selected);
          setHighlightedIndex(-1);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        setHighlightedIndex(-1);
        break;
      default:
        break;
    }
  };

  const handleSuggestionClick = (suggestion: Station) => {
    handleSelectSuggestion(suggestion);
    onChange(suggestion.name, suggestion);
    setHighlightedIndex(-1);
  };

  const showEmpty = open && !loading && query.trim().length >= 2 && suggestions.length === 0 && !suggestionError;

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex flex-col gap-1.5">
        <div className="relative">
          {icon ? (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              {icon}
            </span>
          ) : null}
          <input
            ref={inputRef}
            id={field?.id}
            aria-invalid={hasError}
            aria-describedby={field?.descriptionId}
            role="combobox"
            aria-expanded={open && suggestions.length > 0}
            aria-autocomplete="list"
            type="text"
            value={query}
            onChange={(e) => {
              handleInputChange(e.target.value);
              onChange(e.target.value);
              setHighlightedIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete="off"
            className={cn(
              inputBase,
              icon && 'pl-10',
              hasError && 'border-red-500 focus:ring-red-200',
              disabled && 'cursor-not-allowed bg-slate-50 text-slate-500',
            )}
          />
          {loading && (
            <span className="absolute inset-y-0 right-0 flex items-center pr-3">
              <svg className="h-4 w-4 animate-spin text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </span>
          )}
        </div>
        {error && !field ? <span className="text-xs text-red-600">{error}</span> : null}
      </div>

      {/* Suggestions Dropdown */}
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {suggestions.map((suggestion, index) => (
            <button
              type="button"
              key={`${suggestion.code}-${index}`}
              onClick={() => handleSuggestionClick(suggestion)}
              className={cn(
                'w-full px-3 py-2 text-left text-sm transition-colors hover:bg-blue-50',
                highlightedIndex === index && 'bg-blue-100',
              )}
            >
              <div className="font-medium text-slate-900">{suggestion.name}</div>
              {suggestion.code && suggestion.code !== suggestion.name && (
                <div className="text-xs text-slate-500">{suggestion.code}</div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Empty State */}
      {showEmpty && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-lg">
          No stations found
        </div>
      )}
    </div>
  );
}
