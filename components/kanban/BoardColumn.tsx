"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import TaskCard from "./TaskCard";
import { columnDroppableId } from "@/lib/boardUtils";
import type { ColumnId, Task } from "@/lib/types";

const COL_TOP: Record<ColumnId, string> = {
  todo: "border-t-4 border-t-[#0747a6]",
  inProgress: "border-t-4 border-t-[#ffab00]",
  done: "border-t-4 border-t-[#22a06b]",
};

interface BoardColumnProps {
  columnId: ColumnId;
  title: string;
  subtitle?: string;
  animateDelayMs?: number;
  draggingGlobally: boolean;
  tasks: Task[];
  filteredTaskIds: Set<string>;
  filtersActive: boolean;
  onEdit: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

export default function BoardColumn({
  columnId,
  title,
  subtitle,
  animateDelayMs = 0,
  draggingGlobally,
  tasks,
  filteredTaskIds,
  filtersActive,
  onEdit,
  onDelete,
}: BoardColumnProps) {
  const dropId = columnDroppableId(columnId);
  const { setNodeRef, isOver } = useDroppable({ id: dropId });

  const visibleTasks = tasks.filter((t) => filteredTaskIds.has(t.id));
  const sortIds = visibleTasks.map((t) => t.id);

  const dropHot = draggingGlobally && isOver;

  const shellTone = draggingGlobally
    ? dropHot
      ? "z-[8] opacity-100 border-indigo-500/85 shadow-xl shadow-indigo-500/15"
      : "opacity-[0.82] saturate-[0.93]"
    : "";

  return (
    <div
      style={{ animationDelay: `${animateDelayMs}ms` }}
      className={[
        `${COL_TOP[columnId]} `,
        "animate-board-col relative flex min-h-[min(480px,_52vh)] w-full shrink-0 flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-white/92 via-slate-50/98 to-slate-100/90 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.9)] ring-white/95 ring-inset xl:min-h-[calc(100vh-220px)] xl:w-[clamp(260px,_28vw,380px)]",
        shellTone,
        "motion-safe:ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-safe:transition-[border-color,_box-shadow,_opacity,_filter] motion-safe:[duration:320ms]",
      ].join(" ")}
    >
      <header className="rounded-t-2xl border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-sm xl:sticky xl:top-0 xl:z-[2]">
        <div className="flex items-baseline justify-between gap-2">
          <h2
            className={[
              "text-sm font-bold uppercase tracking-[0.14em]",
              dropHot ? "text-indigo-600" : "text-slate-500",
            ].join(" ")}
          >
            {title}
          </h2>
          <span
            className={[
              "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums motion-safe:[transition:transform_.2s]",
              dropHot
                ? "bg-indigo-100 text-indigo-800 ring-indigo-400 min-h-[26px] min-w-[38px] flex items-center justify-center ring-[1.5px] scale-[1.07] shadow-inner"
                : "bg-slate-200/80 text-slate-700 ring-1 ring-slate-300/55",
            ].join(" ")}
          >
            {visibleTasks.length}
            {filtersActive && tasks.length !== visibleTasks.length ? ` / ${tasks.length}` : ""}
          </span>
        </div>
        {subtitle ? <p className="mt-1 text-xs text-slate-500">{subtitle}</p> : null}
      </header>

      <div
        ref={setNodeRef}
        className={[
          "relative flex flex-1 flex-col gap-2.5 rounded-b-2xl p-3",
          dropHot
            ? "bg-gradient-to-b from-indigo-50/95 via-white/98 to-slate-50/90 ring-1 ring-inset ring-indigo-200/80"
            : "",
        ].join(" ")}
      >
        <SortableContext items={sortIds} strategy={verticalListSortingStrategy}>
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={() => onEdit(task.id)}
              onDelete={() => onDelete(task.id)}
            />
          ))}

          {filtersActive && visibleTasks.length === 0 ? (
            <p className="rounded-xl border border-indigo-200 bg-white px-3 py-6 text-center text-sm leading-relaxed text-slate-600 shadow-sm ring-indigo-100/80 ring-1 backdrop-blur-sm">
              No tasks match filters in this stage.
              <span className="mt-1 block text-xs text-slate-400">
                Clear filters restores hidden cards here ({tasks.length} total).
              </span>
            </p>
          ) : null}

          {!filtersActive && visibleTasks.length === 0 ? (
            <div
              className={[
                "flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-3 py-10 text-center text-sm backdrop-blur-[2px]",
                draggingGlobally && isOver
                  ? "border-indigo-500 bg-indigo-50/95 text-indigo-900 shadow-[inset_0_0_0_2px_theme(colors.indigo.400)]"
                  : "border-slate-300/70 bg-white/55 text-slate-600 hover:border-indigo-200/90",
              ].join(" ")}
            >
              <span aria-hidden className="mb-1 text-lg font-bold opacity-85">
                ↓
              </span>
              <p>No tasks yet.</p>
              <p className="mt-2 max-w-[21ch] text-xs text-slate-400 leading-relaxed">
                Drop here from another lane, or tap <strong className="text-slate-500">New task</strong>.
              </p>
            </div>
          ) : null}
        </SortableContext>
      </div>
    </div>
  );
}
