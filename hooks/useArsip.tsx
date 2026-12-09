"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  ArsipData,
  Course,
  CourseDraft,
  Entry,
  EntryDraft,
  Kelas,
  KelasDraft,
  Profil,
  ProgressMap,
  StatusPengerjaan,
} from "@/lib/types";
import { createLocalRepositories } from "@/lib/repositories";
import { fail, ok, type Result } from "@/lib/result";
import {
  applyEntryUpdate,
  buildEntry,
  findDuplicateUrl,
  removeEntryFromData,
  setProblemFlag,
  validateEntryDraft,
} from "@/lib/services/entry.service";
import {
  applyCourseUpdate,
  buildCourse,
  removeCourseFromData,
  validateCourseDraft,
} from "@/lib/services/course.service";
import { pruneProgress, setProgressStatus } from "@/lib/services/progress.service";

import { createEmptyData, createInitialData } from "@/data/seed";
import { createKelasCode, isKelasCodeValid, normalizeKelasCode } from "@/lib/kelas";
import { fileStore } from "@/lib/filestore";
import { useToast } from "./useToast";

interface ArsipContextValue {
  isReady: boolean;
  data: ArsipData | null;
  courses: Course[];
  entries: Entry[];
  progress: ProgressMap;
  profil: Profil;
  now: Date;
  addEntry: (draft: EntryDraft) => Result<Entry>;
  addEntryWithCourse: (
    draft: EntryDraft,
    courseDraft: CourseDraft,
  ) => Result<{ entry: Entry; course: Course }>;
  editEntry: (id: string, draft: EntryDraft) => Result<Entry>;
  removeEntry: (id: string) => void;
  setProblem: (id: string, value: boolean) => void;
  addCourse: (draft: CourseDraft) => Result<Course>;
  editCourse: (id: string, draft: CourseDraft) => Result<Course>;
  removeCourse: (id: string) => number;
  setStatus: (entryId: string, status: StatusPengerjaan) => void;
  setNama: (nama: string) => void;
  saveKelas: (draft: KelasDraft) => Result<Kelas>;
  regenerateKelasCode: () => Result<Kelas>;
  clearEntries: () => number;
  clearAll: () => void;
}

const ArsipContext = createContext<ArsipContextValue | null>(null);

export function useArsip(): ArsipContextValue {
  const context = useContext(ArsipContext);
  if (!context) throw new Error("useArsip harus dipakai di dalam ArsipProvider");
  return context;
}

export function ArsipProvider({ children }: { children: ReactNode }) {
  const repos = useMemo(() => createLocalRepositories(), []);
  const { showToast } = useToast();

  const [isReady, setIsReady] = useState(false);
  const [data, setData] = useState<ArsipData | null>(null);
  const [progress, setProgressState] = useState<ProgressMap>({});
  const [profil, setProfilState] = useState<Profil>({ nama: "" });
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const loaded = repos.arsip.load();
    const initial = loaded ?? createInitialData();
    const storedProgress = repos.progress.load();
    const validIds = new Set(initial.entries.map((entry) => entry.id));
    const pruned = pruneProgress(storedProgress, validIds);

    setData(initial);
    setProgressState(pruned);
    // Persist first-run data and migrated legacy rows under the current key.
    repos.arsip.save(initial);
    if (Object.keys(pruned).length !== Object.keys(storedProgress).length) {
      repos.progress.save(pruned);
    }

    const saved = repos.profil.load();
    if (saved) setProfilState(saved);
    setNow(new Date());
    setIsReady(true);
  }, [repos]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const commit = useCallback(
    (next: ArsipData): boolean => {
      if (!repos.arsip.save(next)) {
        showToast("Gagal menyimpan data ke penyimpanan browser.", "error");
        return false;
      }
      setData(next);
      return true;
    },
    [repos, showToast],
  );

  const persistProgress = useCallback(
    (next: ProgressMap) => {
      setProgressState(next);
      if (!repos.progress.save(next)) {
        showToast("Gagal menyimpan status pengerjaan.", "error");
      }
    },
    [repos, showToast],
  );

  const addEntry = useCallback(
    (draft: EntryDraft): Result<Entry> => {
      if (!data) return fail("Data kelas belum tersedia.");
      const validated = validateEntryDraft(draft, data.courses);
      if (!validated.ok) return validated;
      const duplicate = findDuplicateUrl(data.entries, validated.data.url ?? "");
      const entry = buildEntry(validated.data, new Date());
      if (!commit({ ...data, isSeed: false, entries: [entry, ...data.entries] })) {
        return fail("Gagal menyimpan entri.");
      }
      return ok(
        entry,
        duplicate ? `Tautan yang sama sudah dipakai oleh "${duplicate.judul}".` : undefined,
      );
    },
    [data, commit],
  );

  const addEntryWithCourse = useCallback(
    (draft: EntryDraft, courseDraft: CourseDraft): Result<{ entry: Entry; course: Course }> => {
      if (!data) return fail("Data kelas belum tersedia.");
      const validatedCourse = validateCourseDraft(courseDraft, data.courses);
      if (!validatedCourse.ok) return validatedCourse;
      const course = buildCourse(validatedCourse.data);
      const validatedEntry = validateEntryDraft(
        { ...draft, courseId: course.id },
        [...data.courses, course],
      );
      if (!validatedEntry.ok) return validatedEntry;
      const duplicate = findDuplicateUrl(data.entries, validatedEntry.data.url ?? "");
      const entry = buildEntry(validatedEntry.data, new Date());
      const saved = commit({
        ...data,
        isSeed: false,
        courses: [...data.courses, course],
        entries: [entry, ...data.entries],
      });
      if (!saved) return fail("Gagal menyimpan entri.");
      return ok(
        { entry, course },
        duplicate ? `Tautan yang sama sudah dipakai oleh "${duplicate.judul}".` : undefined,
      );
    },
    [data, commit],
  );

  const editEntry = useCallback(
    (id: string, draft: EntryDraft): Result<Entry> => {
      if (!data) return fail("Data kelas belum tersedia.");
      const validated = validateEntryDraft(draft, data.courses);
      if (!validated.ok) return validated;
      const duplicate = findDuplicateUrl(data.entries, validated.data.url ?? "", id);
      const updated = applyEntryUpdate(data, id, validated.data, new Date());
      if (!updated.ok) return updated;
      if (!commit(updated.data)) return fail("Gagal menyimpan perubahan entri.");
      const entry = updated.data.entries.find((item) => item.id === id);
      if (!entry) return fail("Entri tidak ditemukan setelah diperbarui.");
      return ok(
        entry,
        duplicate ? `Tautan yang sama juga dipakai oleh "${duplicate.judul}".` : undefined,
      );
    },
    [data, commit],
  );

  const removeEntry = useCallback(
    (id: string) => {
      if (!data) return;
      const entry = data.entries.find((item) => item.id === id);
      if (!commit(removeEntryFromData(data, id))) return;
      if (entry?.berkas?.mode === "lokal") void fileStore.remove(entry.berkas.id);
      if (progress[id]) {
        const next = { ...progress };
        delete next[id];
        persistProgress(next);
      }
    },
    [data, progress, commit, persistProgress],
  );

  const setProblem = useCallback(
    (id: string, value: boolean) => {
      if (!data) return;
      commit(setProblemFlag(data, id, value));
    },
    [data, commit],
  );

  const addCourse = useCallback(
    (draft: CourseDraft): Result<Course> => {
      if (!data) return fail("Data kelas belum tersedia.");
      const validated = validateCourseDraft(draft, data.courses);
      if (!validated.ok) return validated;
      const course = buildCourse(validated.data);
      if (!commit({ ...data, isSeed: false, courses: [...data.courses, course] })) {
        return fail("Gagal menyimpan mata kuliah.");
      }
      return ok(course);
    },
    [data, commit],
  );

  const editCourse = useCallback(
    (id: string, draft: CourseDraft): Result<Course> => {
      if (!data) return fail("Data kelas belum tersedia.");
      const validated = validateCourseDraft(draft, data.courses, id);
      if (!validated.ok) return validated;
      const updated = applyCourseUpdate(data, id, validated.data);
      if (!updated.ok) return updated;
      if (!commit(updated.data)) return fail("Gagal menyimpan perubahan mata kuliah.");
      const course = updated.data.courses.find((item) => item.id === id);
      if (!course) return fail("Mata kuliah tidak ditemukan setelah diperbarui.");
      return ok(course);
    },
    [data, commit],
  );

  const removeCourse = useCallback(
    (id: string): number => {
      if (!data) return 0;
      const removed = data.entries.filter((entry) => entry.courseId === id);
      const result = removeCourseFromData(data, id);
      if (!commit(result.data)) return 0;
      for (const entry of removed) {
        if (entry.berkas?.mode === "lokal") void fileStore.remove(entry.berkas.id);
      }
      const remaining = pruneProgress(
        progress,
        new Set(result.data.entries.map((entry) => entry.id)),
      );
      persistProgress(remaining);
      return result.affected;
    },
    [data, progress, commit, persistProgress],
  );

  const setStatus = useCallback(
    (entryId: string, status: StatusPengerjaan) => {
      persistProgress(setProgressStatus(progress, entryId, status));
    },
    [progress, persistProgress],
  );

  const setNama = useCallback(
    (nama: string) => {
      const trimmed = nama.trim();
      if (!trimmed) return;
      const next = { nama: trimmed };
      setProfilState(next);
      repos.profil.save(next);
    },
    [repos],
  );


  const saveKelas = useCallback(
    (draft: KelasDraft): Result<Kelas> => {
      if (!data) return fail("Data kelas belum tersedia.");
      const nama = draft.nama.trim();
      const prodi = draft.prodi.trim();
      const fakultas = draft.fakultas.trim();
      if (!nama) return fail("Isi nama kelas.");
      if (nama.length > 40) return fail("Nama kelas maksimal 40 karakter.");
      if (!prodi) return fail("Isi prodi.");
      if (prodi.length > 60) return fail("Prodi maksimal 60 karakter.");
      if (!fakultas) return fail("Isi fakultas.");
      if (fakultas.length > 60) return fail("Fakultas maksimal 60 karakter.");

      const existingCode = data.kelas?.kode;
      const kode =
        existingCode && isKelasCodeValid(existingCode)
          ? normalizeKelasCode(existingCode)
          : createKelasCode();
      const kelas: Kelas = { nama, prodi, fakultas, kode };
      const saved = commit({ ...data, isSeed: false, kelas });
      if (!saved) return fail("Gagal menyimpan identitas kelas.");
      return ok(kelas);
    },
    [data, commit],
  );

  const regenerateKelasCode = useCallback((): Result<Kelas> => {
    if (!data) return fail("Data kelas belum tersedia.");
    const current = data.kelas;
    if (!current) return fail("Atur identitas kelas dulu sebelum membuat kode.");
    const kelas: Kelas = { ...current, kode: createKelasCode() };
    const saved = commit({ ...data, isSeed: false, kelas });
    if (!saved) return fail("Gagal membuat kode kelas baru.");
    return ok(kelas);
  }, [data, commit]);
  const clearEntries = useCallback((): number => {
    if (!data) return 0;
    const removed = data.entries.length;
    if (!commit({ ...data, isSeed: false, entries: [] })) return 0;
    void fileStore.clear();
    repos.progress.clear();
    setProgressState({});
    showToast(`${removed} entri dan berkas lokalnya dihapus. Mata kuliah tetap disimpan.`, "success");
    return removed;
  }, [data, commit, repos, showToast]);

  const clearAll = useCallback(() => {
    if (!commit(createEmptyData())) return;
    void fileStore.clear();
    repos.progress.clear();
    setProgressState({});
    showToast("Semua data kelas dan berkas lokal dihapus dari perangkat ini.", "success");
  }, [commit, repos, showToast]);

  const value = useMemo<ArsipContextValue>(
    () => ({
      isReady,
      data,
      courses: data?.courses ?? [],
      entries: data?.entries ?? [],
      progress,
      profil,
      now,
      addEntry,
      addEntryWithCourse,
      editEntry,
      removeEntry,
      setProblem,
      addCourse,
      editCourse,
      removeCourse,
      setStatus,
      setNama,
      saveKelas,
      regenerateKelasCode,
      clearEntries,
      clearAll,
    }),
    [
      isReady,
      data,
      progress,
      profil,
      now,
      addEntry,
      addEntryWithCourse,
      editEntry,
      removeEntry,
      setProblem,
      addCourse,
      editCourse,
      removeCourse,
      setStatus,
      setNama,
      saveKelas,
      regenerateKelasCode,
      clearEntries,
      clearAll,
    ],
  );

  return <ArsipContext.Provider value={value}>{children}</ArsipContext.Provider>;
}
