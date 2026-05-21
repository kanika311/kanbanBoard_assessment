"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo } from "react";
import { issueKeyForTask } from "@/lib/issueKey";
import { assigneeInitials } from "@/lib/userInitials";
import { PRI_LABEL } from "@/lib/taskVisual";
import type { Task } from "@/lib/types";

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = useMemo(
    () => ({
      transform: CSS.Transform.toString(transform),
      transition: transition ?? "transform 200ms cubic-bezier(0.34, 1.3, 0.64, 1)",
    }),
    [transform, transition],
  );

  const issueKey = issueKeyForTask(task.id);
  const p = PRI_LABEL[task.priority];
  const initials = assigneeInitials(task.assignee);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={[
        "group relative flex rounded-lg border border-[#dfe1e6] bg-white text-[#172b4d] shadow-[0_1px_1px_rgb(9_30_66_/_22%)] motion-safe:transition-[transform,box-shadow,opacity] motion-safe:duration-200",
        isDragging
          ? "z-30 cursor-grabbing opacity-[0.34] ring-[0.0625rem] ring-[#4c9aff]"
          : "cursor-default hover:-translate-y-px hover:shadow-md",
      ].join(" ")}
    >
      <button
        type="button"
        aria-label={`Drag issue ${issueKey}`}
        {...listeners}
        className="touch-manipulation flex w-8 shrink-0 cursor-grab flex-col justify-center rounded-l-[4px] border-r border-[#ebecf0] bg-[#f4f5f7] px-0.5 hover:bg-[#ebecf0] active:cursor-grabbing"
      >
        <span aria-hidden className="select-none text-center text-[11px] leading-tight text-[#b3bac5]">
          ⋮
          <br />
          ⋮
        </span>
      </button>

      <div
        className="flex min-w-0 flex-1 flex-col px-3 pb-3 pt-2.5"
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          onEdit();
        }}
        role="presentation"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded bg-[#ebecf0] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#42526e]">
            {issueKey}
          </span>
          <span
            className={`shrink-0 rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${p.className}`}
          >
            {p.label}
          </span>
        </div>
        <h3 className="mt-2 min-w-0 text-[15px] font-semibold leading-snug">{task.title}</h3>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#ebecf0] pt-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#dfe1e6] text-[11px] font-bold text-[#42526e] ring-[0.0625rem] ring-[#c1c7d0]"
              aria-hidden
            >
              {initials}
            </span>
            <span className="truncate text-[13px] font-medium">
              {task.assignee.trim() ? task.assignee : "Unassigned"}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="rounded-[3px] bg-[#f4f5f7] px-2 py-1 text-[11px] font-semibold text-[#0747a6] hover:bg-[#deebff]"
            >
              Edit
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="rounded-[3px] px-2 py-1 text-[11px] font-semibold text-[#de350b] hover:bg-[#ffebe6]"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
