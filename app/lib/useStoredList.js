"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// List ko browser (localStorage) me save karta hai taake page refresh
// karne ke baad bhi data ghayab na ho. useSyncExternalStore is liye
// use kiya hai taake hydration error bhi na aye aur lint bhi pass ho.
const EVENT_PREFIX = "karobar-list-changed:";

function subscribeToKey(key, onChange) {
  if (typeof window === "undefined") return () => {};
  const handler = () => onChange();
  window.addEventListener("storage", handler);
  window.addEventListener(EVENT_PREFIX + key, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(EVENT_PREFIX + key, handler);
  };
}

function readSnapshot(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export default function useStoredList(key, defaultList) {
  const fallback = JSON.stringify(defaultList);

  const subscribe = useCallback(
    (onChange) => subscribeToKey(key, onChange),
    [key]
  );
  const getSnapshot = useCallback(
    () => readSnapshot(key, fallback),
    [key, fallback]
  );
  const getServerSnapshot = useCallback(() => fallback, [fallback]);

  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const list = useMemo(() => {
    try {
      const parsed = JSON.parse(snapshot);
      return Array.isArray(parsed) ? parsed : JSON.parse(fallback);
    } catch {
      return JSON.parse(fallback);
    }
  }, [snapshot, fallback]);

  const setList = useCallback(
    (value) => {
      let current = [];
      try {
        current = JSON.parse(readSnapshot(key, fallback));
      } catch {
        current = [];
      }
      const next = typeof value === "function" ? value(current) : value;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // storage full ho to ignore karo
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(EVENT_PREFIX + key));
      }
    },
    [key, fallback]
  );

  return [list, setList];
}

export function formatRs(value) {
  const num = Number(value) || 0;
  return `Rs. ${num.toLocaleString("en-PK")}`;
}

export function todayDate() {
  return new Date().toISOString().slice(0, 10);
}
