"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useBoard } from "@/context/BoardContext";
import { findTaskById, findTaskLocation, filterTasks } from "@/lib/boardUtils";
import { issueKeyForTask } from "@/lib/issueKey";
import { PRI_LABEL } from "@/lib/taskVisual";
import BoardTopRail from "./BoardTopRail";
import BoardColumn from "./BoardColumn";
import KanbanToolbar from "./KanbanToolbar";
import TaskDialog from "./TaskDialog";
import type { ColumnsState, ColumnId, Task } from "@/lib/types";
import { COLUMN_IDS, COLUMN_LABELS } from "@/lib/types";

function ActiveDragPreview({ columns, id }: { columns: ColumnsState; id: string }) {
  const t = findTaskById(columns, id);
  if (!t) return null;
  const p = PRI_LABEL[t.priority];
  const key = issueKeyForTask(t.id);
  return (
    <div className="-rotate-[1deg] w-[min(calc(100vw-2rem),320px)] cursor-grabbing rounded-xl border-[2px] border-dashed border-indigo-300 bg-gradient-to-br from-white via-indigo-50/50 to-white p-4 shadow-[0_28px_60px_-15px_rgb(79_70_229_/_52%)] ring-8 ring-white/90 backdrop-blur-sm">
      <div className="pointer-events-none flex items-start gap-2">
        <span className={`mt-1 h-10 w-[3px] shrink-0 rounded-full ${p.barClass}`} />
        <div className="flex-1">
          <span className="inline-block rounded bg-[#ebecf0] px-1 font-mono text-[11px] font-semibold text-[#42526e]">
            {key}
          </span>
          <div className="mt-2 flex items-start justify-between gap-2">
            <span className="text-[14px] font-bold leading-snug text-slate-900">{t.title}</span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${p.className}`}
            >
              {p.label}
            </span>
          </div>
          <p className="mt-2 text-[12px] text-slate-500">
            {t.assignee ? <span>{t.assignee}</span> : <span className="italic">Unassigned</span>}
          </p>
        </div>
      </div>
      <div className="mt-4 flex justify-center rounded-lg bg-gradient-to-r from-indigo-50 to-violet-50 py-2 text-[11px] font-semibold text-indigo-700 ring-indigo-200 ring-1">
        Dragging — hover highlighted lane target
      </div>
    </div>
  );
}

function HydratePulse() {
  return (
    <div className="mx-auto mt-28 flex max-w-md flex-col items-center gap-5 px-6">
      {[0, 120, 240].map((delay) => (
        <div
          key={delay}
          className="h-36 w-full animate-pulse rounded-2xl border border-slate-200/95 bg-white/92 shadow-xl ring-[1px] ring-slate-200"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
      <p className="text-center text-[13px] font-medium tracking-tight text-slate-500">
        Hydrating lanes…
      </p>
    </div>
  );
}

export default function KanbanBoardInner() {
  const { columns, filters, hydrated, applyDrag, addTask, updateTask, deleteTask, undo } =
    useBoard();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [createDefaultCol, setCreateDefaultCol] = useState<ColumnId>("todo");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const pid = window.setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(pid);
  }, [toast]);

  useEffect(() => {
    const onWin = (e: KeyboardEvent) => {
      if (dialogOpen) return;
      if (e.repeat) return;
      const target = e.target;
      if (!target || !(target instanceof HTMLElement)) return;
      if (target.closest("input,textarea,select,[contenteditable='true']")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (!mod || e.shiftKey || e.code !== "KeyZ") return;
      e.preventDefault();
      undo();
    };
    window.addEventListener("keydown", onWin, true);
    return () => window.removeEventListener("keydown", onWin, true);
  }, [undo, dialogOpen]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 9 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const filtersActive =
    filters.priority !== "all" ||
    filters.assignee.trim().length > 0 ||
    filters.quickQuery.trim().length > 0;

  const setsByColumn = useMemo(() => {
    const todo = new Set(filterTasks(columns.todo, filters).map((t) => t.id));
    const inProgress = new Set(
      filterTasks(columns.inProgress, filters).map((t) => t.id),
    );
    const done = new Set(filterTasks(columns.done, filters).map((t) => t.id));
    return {
      todo,
      inProgress,
      done,
    } satisfies Record<ColumnId, Set<string>>;
  }, [columns, filters]);

  const handleDragEnd = useCallback(
    (e: DragEndEvent) => {
      setActiveTaskId(null);
      applyDrag(String(e.active.id), e.over?.id?.toString());
    },
    [applyDrag],
  );

  const startDrag = useCallback((e: DragStartEvent) => {
    setActiveTaskId(String(e.active.id));
  }, []);

  const editingLocation = editingTaskId
    ? findTaskLocation(columns, editingTaskId)
    : undefined;
  const editingTask = editingTaskId
    ? findTaskById(columns, editingTaskId)
    : undefined;
  const editingColumn: ColumnId = editingLocation?.columnId ?? "todo";

  const onSavePayload = (
    payload: Omit<Task, "id"> & { columnId?: ColumnId },
    taskId?: string,
  ) => {
    if (dialogMode === "create") {
      const col = payload.columnId ?? "todo";
      const { columnId: _omit, ...rest } = payload;
      addTask(col, rest);
      setToast("Task added — drag onto any lane whenever you’d like.");
      return;
    }
    if (taskId) {
      updateTask(taskId, {
        title: payload.title,
        assignee: payload.assignee,
        priority: payload.priority,
      });
      setToast("Updated — Undo or reshuffle anytime.");
    }
  };

  if (!hydrated) {
    return <HydratePulse />;
  }

  return (
    <div className="flex flex-1 flex-col pb-[max(7rem,_env(safe-area-inset-bottom))] xl:pb-12">
      <BoardTopRail />

      {toast ? (
        <div className="animate-toast-msg pointer-events-none fixed left-4 right-4 top-[120px] z-[120] mx-auto flex max-w-md justify-center md:left-1/2 md:right-auto md:w-max md:-translate-x-1/2 md:top-[96px]">
          <div className="rounded-full border border-indigo-200 bg-white px-5 py-2.5 text-center text-[13px] font-semibold text-indigo-900 shadow-xl ring-[1px] ring-indigo-200 backdrop-blur-sm">
            {toast}
          </div>
        </div>
      ) : null}

      <KanbanToolbar
        onAddTask={() => {
          setCreateDefaultCol("todo");
          setDialogMode("create");
          setEditingTaskId(null);
          setDialogOpen(true);
        }}
      />

      <DndContext
        collisionDetection={closestCorners}
        sensors={sensors}
        onDragStart={startDrag}
        onDragCancel={() => setActiveTaskId(null)}
        onDragEnd={handleDragEnd}
      >
        <div className="mx-auto grid w-full max-w-[1540px] flex-1 auto-rows-min grid-cols-1 gap-6 px-4 py-10 md:px-8 lg:[grid-template-columns:repeat(auto-fit,minmax(280px,1fr))] lg:gap-x-10 lg:gap-y-14 lg:pb-16">
          {COLUMN_IDS.map((cid, idx) => (
            <div key={cid} className="w-full shrink-0 sm:mx-auto sm:max-w-md lg:mx-0 lg:max-w-none">
              <BoardColumn
                columnId={cid}
                title={COLUMN_LABELS[cid]}
                animateDelayMs={idx * 115}
                draggingGlobally={!!activeTaskId}
                subtitle={
                  filtersActive ? "Counters show matched / totals for this lane" : undefined
                }
                tasks={columns[cid]}
                filteredTaskIds={setsByColumn[cid]}
                filtersActive={filtersActive}
                onEdit={(tid) => {
                  setEditingTaskId(tid);
                  setDialogMode("edit");
                  setDialogOpen(true);
                }}
                onDelete={(tid) => {
                  const target = findTaskById(columns, tid)?.title ?? "";
                  if (typeof window !== "undefined" && window.confirm(`Delete “${target}”?`))
                    deleteTask(tid);
                }}
              />
            </div>
          ))}
        </div>

        <DragOverlay
          dropAnimation={{ duration: 240, easing: "cubic-bezier(0.2, 0.82, 0.22, 1)" }}
        >
          {activeTaskId ? <ActiveDragPreview columns={columns} id={activeTaskId} /> : null}
        </DragOverlay>

        {activeTaskId ? (
          <div className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-4 right-4 z-[90] mx-auto flex max-w-xl justify-center">
            <span className="rounded-full bg-slate-900/[0.93] px-4 py-2 text-center text-[12px] font-semibold text-white shadow-xl ring-[1px] ring-white/25 backdrop-blur-sm">
              Aim for violet/glow cues — reorder inside lanes or hop across them.
            </span>
          </div>
        ) : null}
      </DndContext>

      <TaskDialog
        mode={dialogMode}
        open={dialogOpen}
        defaultColumn={editingTaskId ? editingColumn : createDefaultCol}
        task={editingTask}
        columns={COLUMN_IDS}
        labels={COLUMN_LABELS}
        onClose={() => {
          setDialogOpen(false);
          setEditingTaskId(null);
        }}
        onSave={onSavePayload}
      />
    </div>
  );
}
