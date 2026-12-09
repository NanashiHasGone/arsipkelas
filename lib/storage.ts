export interface StorageAdapter {
  read(key: string): string | null;
  write(key: string, value: string): boolean;
  remove(key: string): void;
}

/** Safe wrapper around localStorage/sessionStorage; never throws at call sites. */
export function createWebStorage(kind: "local" | "session"): StorageAdapter {
  function getStore(): Storage | null {
    if (typeof window === "undefined") return null;
    try {
      return kind === "local" ? window.localStorage : window.sessionStorage;
    } catch {
      return null;
    }
  }

  return {
    read(key) {
      const store = getStore();
      if (!store) return null;
      try {
        return store.getItem(key);
      } catch {
        return null;
      }
    },
    write(key, value) {
      const store = getStore();
      if (!store) return false;
      try {
        store.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      const store = getStore();
      if (!store) return;
      try {
        store.removeItem(key);
      } catch {
        // Storage may be blocked; nothing useful to do here.
      }
    },
  };
}
