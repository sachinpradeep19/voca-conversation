"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ACCENT_STORAGE_KEY,
  isAccent,
  type Accent,
} from "@/app/types/voca";

export function useAccentPreference() {
  const [accent, setAccentState] = useState<Accent | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (isAccent(saved)) setAccentState(saved);
    setHydrated(true);
  }, []);

  const setAccent = useCallback((next: Accent) => {
    setAccentState(next);
    localStorage.setItem(ACCENT_STORAGE_KEY, next);
  }, []);

  return { accent, setAccent, hydrated, hasAccent: accent !== null };
}
