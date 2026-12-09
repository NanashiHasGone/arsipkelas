import type { ProgressMap, StatusPengerjaan } from "../types";

export function setProgressStatus(
  progress: ProgressMap,
  entryId: string,
  status: StatusPengerjaan,
): ProgressMap {
  return { ...progress, [entryId]: status };
}

/** Drop progress rows whose entries no longer exist. */
export function pruneProgress(progress: ProgressMap, validIds: Set<string>): ProgressMap {
  const next: ProgressMap = {};
  for (const [id, status] of Object.entries(progress)) {
    if (validIds.has(id)) next[id] = status;
  }
  return next;
}
