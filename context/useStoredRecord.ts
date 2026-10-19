import { useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type RecordStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};
export type StoredRecordState<T> = {
  value: T;
  status: "loading" | "ready" | "error";
  saveError: boolean;
};

// Keep writes ordered across screen remounts as well as within a single visit.
// A new reader waits for earlier writes before restoring its saved record.
const pendingWrites = new Map<string, Promise<void>>();

export function createStoredRecord<T>({
  key,
  initialValue,
  decode,
  storage = AsyncStorage,
}: {
  key: string;
  initialValue: T;
  decode: (raw: string) => T;
  storage?: RecordStorage;
}) {
  let state: StoredRecordState<T> = {
    value: initialValue,
    status: "loading",
    saveError: false,
  };
  let active = false;
  let readRevision = 0;
  let writeRevision = 0;
  const listeners = new Set<(next: StoredRecordState<T>) => void>();
  const valueRef = { current: initialValue };
  const publish = (next: StoredRecordState<T>) => {
    state = next;
    valueRef.current = next.value;
    if (active) listeners.forEach((listener) => listener(next));
  };
  const load = async () => {
    if (!active) return;
    const revision = ++readRevision;
    publish({ ...state, status: "loading" });
    const isCurrent = () => active && revision === readRevision;
    try {
      let pending = pendingWrites.get(key);
      while (pending) {
        await pending;
        if (!isCurrent()) return;
        pending = pendingWrites.get(key);
      }
      const raw = await storage.getItem(key);
      if (!isCurrent()) return;
      // Only a genuinely absent record may initialise a fresh adventure.
      // Invalid or unreadable records remain untouched until a successful retry.
      const value = raw === null ? initialValue : decode(raw);
      publish({ value, status: "ready", saveError: false });
    } catch {
      if (isCurrent()) publish({ ...state, status: "error" });
    }
  };
  return {
    valueRef,
    getState: () => state,
    subscribe(listener: (next: StoredRecordState<T>) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      active = true;
      void load();
    },
    retry: load,
    dispose() {
      active = false;
      readRevision += 1;
    },
    setValue(next: T | ((previous: T) => T)) {
      if (!active || state.status !== "ready") return false;
      const value =
        typeof next === "function"
          ? (next as (previous: T) => T)(valueRef.current)
          : next;
      const serialized = JSON.stringify(value);
      const revision = ++writeRevision;
      publish({ ...state, value });
      const previous = pendingWrites.get(key) || Promise.resolve();
      const pending = previous
        .then(() => storage.setItem(key, serialized))
        .then(() => {
          if (active && revision === writeRevision)
            publish({ ...state, saveError: false });
        })
        .catch(() => {
          if (active && revision === writeRevision)
            publish({ ...state, saveError: true });
        });
      pendingWrites.set(key, pending);
      void pending.then(() => {
        if (pendingWrites.get(key) === pending) pendingWrites.delete(key);
      });
      return true;
    },
  };
}

export default function useStoredRecord<T>(
  key: string,
  initialValue: T,
  decode: (raw: string) => T,
) {
  const recordRef = useRef<ReturnType<typeof createStoredRecord<T>> | null>(
    null,
  );
  if (!recordRef.current)
    recordRef.current = createStoredRecord({ key, initialValue, decode });
  const record = recordRef.current;
  const [state, setState] = useState(record.getState);
  useEffect(() => {
    const unsubscribe = record.subscribe(setState);
    record.start();
    return () => {
      unsubscribe();
      record.dispose();
    };
  }, [record]);
  return {
    ...state,
    valueRef: record.valueRef,
    setValue: record.setValue,
    retry: record.retry,
  };
}
