import { describe, expect, it } from "vitest";
import { createProgressRepository } from "../repositories";
import { PROGRESS_KEY } from "../constants";
import type { StorageAdapter } from "../storage";

function memoryAdapter(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const adapter: StorageAdapter & { dump(): Record<string, string> } = {
    read: (key) => data.get(key) ?? null,
    write: (key, value) => {
      data.set(key, value);
      return true;
    },
    remove: (key) => {
      data.delete(key);
    },
    dump: () => Object.fromEntries(data),
  };
  return adapter;
}

describe("progress repository", () => {
  it("folds the retired 'sedang' status into 'belum'", () => {
    const adapter = memoryAdapter({
      [PROGRESS_KEY]: JSON.stringify({ a: "sedang", b: "selesai", c: "belum" }),
    });
    const repo = createProgressRepository(adapter);

    expect(repo.load()).toEqual({ a: "belum", b: "selesai", c: "belum" });
  });

  it("round-trips the remaining statuses", () => {
    const adapter = memoryAdapter();
    const repo = createProgressRepository(adapter);

    expect(repo.save({ a: "belum", b: "selesai" })).toBe(true);
    expect(repo.load()).toEqual({ a: "belum", b: "selesai" });
  });
});
