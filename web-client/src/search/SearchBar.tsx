import { Building2, Search, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useCampusStore } from '../state/useCampusStore';
import { ConfidenceBadge } from '../ui/ConfidenceBadge';
import { searchCampusEntities } from './searchEngine';

/**
 * Keyboard-accessible destination search bar (engineering/frontend-engineering.md).
 * Works independently of the 3D canvas with ArrowUp/ArrowDown/Enter/Escape controls.
 */
export function SearchBar() {
  const buildings = useCampusStore((s) => s.buildings);
  const facilities = useCampusStore((s) => s.facilities);
  const searchQuery = useCampusStore((s) => s.searchQuery);
  const categoryFilter = useCampusStore((s) => s.categoryFilter);
  const setSearchQuery = useCampusStore((s) => s.setSearchQuery);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const selectFloor = useCampusStore((s) => s.selectFloor);

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => searchCampusEntities(buildings, facilities, searchQuery, categoryFilter),
    [buildings, facilities, searchQuery, categoryFilter],
  );

  const handleSelectResult = (index: number) => {
    const item = results[index];
    if (!item) return;
    if (item.buildingId) {
      selectBuilding(item.buildingId, true);
    }
    if (item.floorId) {
      selectFloor(item.floorId);
    }
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex((prev) =>
        results.length > 0 ? (prev + 1) % results.length : 0,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
    } else if (e.key === 'Enter' && isOpen && results.length > 0) {
      e.preventDefault();
      handleSelectResult(Math.min(highlightedIndex, results.length - 1));
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      if (isOpen) {
        setIsOpen(false);
      } else if (searchQuery) {
        setSearchQuery('');
      }
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative w-full max-w-md" role="search" aria-label="Search campus destinations">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-500"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            // Delay allows mouse click on result items before closing
            setTimeout(() => setIsOpen(false), 160);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search buildings, codes, or references..."
          aria-label="Search campus buildings, rooms, or facilities"
          aria-expanded={isOpen}
          aria-controls="campus-search-results"
          aria-autocomplete="list"
          className="h-11 w-full rounded-xl border border-slate-300/90 bg-white/95 pl-10 pr-9 text-sm text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-cjc-red focus:bg-white focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search query"
            className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          id="campus-search-results"
          role="listbox"
          aria-label="Matching campus destinations"
          className="absolute left-0 right-0 top-12 z-40 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white/98 p-1.5 shadow-lg"
        >
          {results.length === 0 ? (
            <div className="px-3 py-4 text-center text-sm text-slate-600">
              No published destinations match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === Math.min(highlightedIndex, results.length - 1);
              return (
                <button
                  key={`${item.entityType}-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectResult(idx);
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    active ? 'bg-cjc-red-soft text-slate-950' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Building2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? 'text-cjc-red' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                          {item.code}
                        </span>
                        <span className="truncate text-sm font-medium text-slate-900">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ConfidenceBadge confidence={item.confidence} />
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
