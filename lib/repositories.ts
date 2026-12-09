import type { ArsipData, Profil, ProgressMap } from "./types";
import { arsipDataSchema, profilSchema, progressSchema } from "./schema";
import { createWebStorage, type StorageAdapter } from "./storage";
import { LEGACY_PROGRESS_KEYS, LEGACY_SEED_ENTRY_IDS, LEGACY_STORAGE_KEYS, PROFILE_KEY, PROGRESS_KEY, STORAGE_KEY } from "./constants";

export interface ArsipRepository {
  load(): ArsipData | null;
  save(data: ArsipData): boolean;
  clear(): void;
}

export interface ProgressRepository {
  load(): ProgressMap;
  save(progress: ProgressMap): boolean;
  clear(): void;
}

export interface ProfileRepository {
  load(): Profil | null;
  save(profil: Profil): boolean;
}

function parseArsip(raw: string | null): ArsipData | null {
  if (!raw) return null;
  try {
    const parsed = arsipDataSchema.safeParse(JSON.parse(raw));
    return parsed.success ? (parsed.data as ArsipData) : null;
  } catch {
    return null;
  }
}

/**
 * Drop only demo rows from older versions. User-created entries keep their
 * ids and are migrated untouched.
 */
function withoutLegacySeed(entries: ArsipData["entries"]): ArsipData["entries"] {
  return entries.filter((entry) => !LEGACY_SEED_ENTRY_IDS.has(entry.id));
}

export function createArsipRepository(adapter: StorageAdapter): ArsipRepository {
  return {
    load() {
      const current = parseArsip(adapter.read(STORAGE_KEY));
      if (current) return { ...current, isSeed: false };

      for (const key of LEGACY_STORAGE_KEYS) {
        const legacy = parseArsip(adapter.read(key));
        if (!legacy) continue;
        adapter.remove(key);
        return { ...legacy, isSeed: false, entries: withoutLegacySeed(legacy.entries) };
      }
      return null;
    },
    save(data) {
      return adapter.write(STORAGE_KEY, JSON.stringify(data));
    },
    clear() {
      adapter.remove(STORAGE_KEY);
    },
  };
}

export function createProgressRepository(adapter: StorageAdapter): ProgressRepository {
  /**
   * The retired "sedang" status is folded back to "belum" so old stored
   * progress keeps working after the status set was narrowed.
   */
  const normalize = (value: unknown): unknown => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return value;
    const out: Record<string, unknown> = {};
    for (const [id, status] of Object.entries(value as Record<string, unknown>)) {
      out[id] = status === "sedang" ? "belum" : status;
    }
    return out;
  };

  const parse = (raw: string | null): ProgressMap | null => {
    if (!raw) return null;
    try {
      const parsed = progressSchema.safeParse(normalize(JSON.parse(raw)));
      return parsed.success ? (parsed.data as ProgressMap) : null;
    } catch {
      return null;
    }
  };

  return {
    load() {
      const current = parse(adapter.read(PROGRESS_KEY));
      if (current) return current;

      for (const key of LEGACY_PROGRESS_KEYS) {
        const legacy = parse(adapter.read(key));
        if (!legacy) continue;
        adapter.remove(key);
        adapter.write(PROGRESS_KEY, JSON.stringify(legacy));
        return legacy;
      }
      return {};
    },
    save(progress) {
      return adapter.write(PROGRESS_KEY, JSON.stringify(progress));
    },
    clear() {
      adapter.remove(PROGRESS_KEY);
    },
  };
}

export function createProfileRepository(adapter: StorageAdapter): ProfileRepository {
  return {
    load() {
      const raw = adapter.read(PROFILE_KEY);
      if (!raw) return null;
      try {
        const parsed = profilSchema.safeParse(JSON.parse(raw));
        return parsed.success ? (parsed.data as Profil) : null;
      } catch {
        return null;
      }
    },
    save(profil) {
      return adapter.write(PROFILE_KEY, JSON.stringify(profil));
    },
  };
}

export interface Repositories {
  arsip: ArsipRepository;
  progress: ProgressRepository;
  profil: ProfileRepository;
}

export function createLocalRepositories(): Repositories {
  const local = createWebStorage("local");
  return {
    arsip: createArsipRepository(local),
    progress: createProgressRepository(local),
    profil: createProfileRepository(local),
  };
}
