"use client";

import { useState } from "react";
import type { Course, Entry } from "@/lib/types";
import { EntryRow } from "./EntryRow";
import { EntryDetailDialog } from "./EntryDetailDialog";

export function EntryList({
  entries,
  courses,
  onEdit,
  onDelete,
}: {
  entries: Entry[];
  courses: Course[];
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
}) {
  const courseMap = new Map(courses.map((course) => [course.id, course]));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = entries.find((entry) => entry.id === selectedId) ?? null;

  return (
    <>
      <div className="border-t border-line bg-surface px-3 sm:px-4">
        {entries.map((entry, index) => (
          <EntryRow
            key={entry.id}
            entry={entry}
            course={courseMap.get(entry.courseId)}
            index={index}
            onOpen={() => setSelectedId(entry.id)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
      <EntryDetailDialog
        entry={selected}
        course={selected ? courseMap.get(selected.courseId) : undefined}
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </>
  );
}
