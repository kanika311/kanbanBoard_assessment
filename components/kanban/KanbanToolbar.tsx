"use client";

import { useBoard } from "@/context/BoardContext";
import { collectAssignees } from "@/lib/boardUtils";

export default function KanbanToolbar({
  onAddTask,
}: {
  onAddTask: () => void;
}) {
  const { filters, setFilters, undo, canUndo, columns } = useBoard();

  const assignees = collectAssignees(columns);
  const filtersActive =
    filters.priority !== "all" ||
    filters.assignee.trim().length > 0 ||
    filters.quickQuery.trim().length > 0;

  const control =
    "rounded-md border border-[#dfe1e6] bg-white px-3 py-2 text-[15px] text-[#172b4d] shadow-sm hover:border-[#c1c7d0] focus-visible:border-[#4c9aff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c9aff]";

  return (
    <header className="relative z-[48] border-b border-[#dfe1e6] bg-[#f4f5f7]/98 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-4 md:flex-row md:flex-wrap md:items-start md:justify-between md:gap-8 lg:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5e6c84]">
            Quick filters
          </p>
          <p className="mt-1 hidden max-w-md text-[13px] leading-relaxed text-[#626f86] lg:block">
            Title search sits in the top banner. Use ⌘ / Ctrl Z outside fields to undo, same as Undo.
          </p>
        </div>

        <div className="flex w-full flex-col gap-4 md:flex-[1_1_520px] md:flex-row md:items-end">
          <label className="flex min-w-[132px] flex-1 flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#5e6c84]">
            Priority
            <select
              value={filters.priority}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  priority: e.target.value as typeof f.priority,
                }))
              }
              className={control}
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label className="flex min-w-[200px] flex-[2] flex-col gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#5e6c84]">
            Assignee contains
            <input
              type="text"
              value={filters.assignee}
              onChange={(e) =>
                setFilters((f) => ({ ...f, assignee: e.target.value }))
              }
              list="assignees-suggest"
              placeholder="Substring match…"
              className={`${control} normal-case`}
            />
            <datalist id="assignees-suggest">
              {assignees.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </label>

          <div className="flex flex-wrap gap-2 md:ml-auto md:justify-end">
            {filtersActive && (
              <button
                type="button"
                onClick={() =>
                  setFilters(() => ({
                    priority: "all",
                    assignee: "",
                    quickQuery: "",
                  }))
                }
                className="rounded-md border border-[#dfe1e6] bg-white px-4 py-2 text-sm font-semibold text-[#172b4d] hover:bg-[#ebecf0]"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              title="⌘ / Ctrl Z"
              onClick={() => undo()}
              disabled={!canUndo}
              className="rounded-md bg-[#172b4d] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0f1f33] disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => {
                void onAddTask();
              }}
              className="rounded-md bg-[#0052cc] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0747a6]"
            >
              + Create issue
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
