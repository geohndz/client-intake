"use client";

import { useState, useTransition } from "react";
import {
  createNote,
  deleteNote,
  updateNote,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/format";

type NoteItem = {
  id: string;
  content: string;
  createdAt: Date | string;
  updatedAt: Date | string;
};

export function NotesPanel({
  projectId,
  notes,
}: {
  projectId: string;
  notes: NoteItem[];
}) {
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function add() {
    setError(null);
    startTransition(async () => {
      const result = await createNote(projectId, content);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setContent("");
    });
  }

  function saveEdit(id: string) {
    setError(null);
    startTransition(async () => {
      const result = await updateNote(id, editContent);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setEditingId(null);
    });
  }

  return (
    <section className="bk-card flex flex-col gap-5">
      <div>
        <h2 className="bk-section-title">Internal Notes</h2>
        <p className="bk-support mt-1">Private — never visible to the client.</p>
      </div>

      <div className="flex flex-col gap-3">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a note…"
          className="min-h-[100px]"
        />
        <div className="flex justify-end">
          <Button type="button" size="sm" onClick={add} disabled={pending}>
            Add note
          </Button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <ul className="flex flex-col gap-4">
        {notes.map((note) => (
          <li key={note.id} className="bk-tile px-5 py-4">
            <p className="bk-meta mb-2">{formatShortDate(note.createdAt)}</p>
            {editingId === note.id ? (
              <div className="flex flex-col gap-3">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="xs"
                    onClick={() => saveEdit(note.id)}
                    disabled={pending}
                  >
                    Save
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                  {note.content}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setEditingId(note.id);
                      setEditContent(note.content);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      if (confirmingId !== note.id) {
                        setConfirmingId(note.id);
                        return;
                      }
                      startTransition(async () => {
                        await deleteNote(note.id);
                        setConfirmingId(null);
                      });
                    }}
                  >
                    {confirmingId === note.id ? "Confirm delete" : "Delete"}
                  </Button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
