"use client";

import { useEffect, useId, useState } from "react";
import type { ColumnId, Priority, Task } from "@/lib/types";

const PRI_OPTS: Priority[] = ["low", "medium", "high"];

interface TaskDialogProps {
  open: boolean;
  defaultColumn?: ColumnId;
  task?: Task;
  columns: ColumnId[];
  labels: Record<ColumnId, string>;
  mode: "create" | "edit";
  onClose: () => void;
  onSave: (payload: Omit<Task, "id"> & { columnId?: ColumnId }, taskId?: string) => void;
}

export default function TaskDialog({
  open,
  defaultColumn = "todo",
  task,
  columns,
  labels,
  mode,
  onClose,
  onSave,
}: TaskDialogProps) {
  const titleId = useId();
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [lane, setLane] = useState<ColumnId>(defaultColumn);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && task) {
      setTitle(task.title);
      setAssignee(task.assignee);
      setPriority(task.priority);
    } else {
      setTitle("");
      setAssignee("");
      setPriority("medium");
      setLane(defaultColumn);
    }
  }, [open, mode, task, defaultColumn]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (mode === "create") onSave({ title, assignee, priority, columnId: lane });
    else if (task) onSave({ title, assignee, priority }, task.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[220] flex items-end justify-center p-4 sm:items-center"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 cursor-default bg-slate-950/55 backdrop-blur-[3px] transition-colors hover:bg-slate-950/65 motion-safe:[transition-duration:180ms]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-dialog-panel relative z-10 mx-auto w-full max-h-[88vh] max-w-lg overflow-y-auto rounded-3xl border border-slate-200/93 bg-white/98 px-7 py-[1.625rem] text-slate-900 shadow-[0_52px_80px_-50px_rgb(31_41_55_/_78%)] ring-indigo-200/93 ring-[1px] backdrop-blur-sm"
      >
        <h2 id={titleId} className="text-lg font-bold text-slate-900">
          {mode === "create" ? "Create task" : "Edit task"}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {mode === "create"
            ? "Title is required. Filters never delete data — tasks stay in place until cleared."
            : "Changes persist immediately once saved."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "create" ? (
            <label className="block text-sm font-semibold text-slate-700">
              Initial stage
              <select
                value={lane}
                onChange={(e) => setLane(e.target.value as ColumnId)}
                className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-medium text-slate-900 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>
                    {labels[c]}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="block text-sm font-semibold text-slate-700">
            Title<span className="text-rose-500"> *</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief, actionable title"
              autoFocus={mode === "edit"}
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Assignee
            <input
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Display name — used for filtering"
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal text-slate-900 placeholder:text-slate-400 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-medium lowercase text-slate-900 capitalize shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {PRI_OPTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow hover:bg-indigo-700 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {mode === "create" ? "Add task" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
