"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_FILTERS, type Filters, type PlanId } from "@/content/homes";

export type Intent = "home" | "invest" | "land" | "agent";

export type ShortItem = {
  key: string;
  homeId: string;
  unitId: string;
  plan: PlanId;
};

type Toast = { text: string; key: number } | null;

type SiteState = {
  shortlist: ShortItem[];
  addToShortlist: (item: Omit<ShortItem, "key">, message: string) => void;
  removeFromShortlist: (key: string) => void;
  filters: Filters;
  setFilters: (next: Partial<Filters>) => void;
  resetFilters: () => void;
  intent: Intent;
  setIntent: (intent: Intent) => void;
};

const SiteContext = createContext<SiteState | null>(null);

/**
 * One small store for the whole journey: the visitor's intent (picked on
 * the pendulum), the runway filters (also set from the building types),
 * and the shortlist that rides along into the inspection form.
 */
export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [shortlist, setShortlist] = useState<ShortItem[]>([]);
  const [filters, setFiltersState] = useState<Filters>(DEFAULT_FILTERS);
  const [intent, setIntent] = useState<Intent>("home");
  const [toast, setToast] = useState<Toast>(null);

  const addToShortlist = useCallback((item: Omit<ShortItem, "key">, message: string) => {
    const key = `${item.unitId}:${item.plan}`;
    setShortlist((list) => (list.some((i) => i.key === key) ? list : [...list, { ...item, key }]));
    setToast({ text: message, key: Date.now() });
  }, []);

  const removeFromShortlist = useCallback((key: string) => {
    setShortlist((list) => list.filter((i) => i.key !== key));
  }, []);

  const setFilters = useCallback((next: Partial<Filters>) => {
    setFiltersState((f) => ({ ...f, ...next }));
  }, []);

  const resetFilters = useCallback(() => setFiltersState(DEFAULT_FILTERS), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo(
    () => ({
      shortlist,
      addToShortlist,
      removeFromShortlist,
      filters,
      setFilters,
      resetFilters,
      intent,
      setIntent,
    }),
    [shortlist, addToShortlist, removeFromShortlist, filters, setFilters, resetFilters, intent],
  );

  return (
    <SiteContext.Provider value={value}>
      {children}
      <div className="site-toast" role="status" aria-live="polite">
        {toast ? (
          <p key={toast.key}>
            <span>{toast.text}</span>
            <a href="#inspect">Shortlist ({shortlist.length})</a>
          </p>
        ) : null}
      </div>
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside <SiteProvider>");
  return ctx;
}
