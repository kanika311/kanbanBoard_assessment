"use client";

import { useBoard } from "@/context/BoardContext";

/** Jira-style top rail: breadcrumbs, view pills, backlog search (binds `filters.quickQuery`). */
export default function BoardTopRail() {
  const { filters, setFilters, activeWorkspaceName } = useBoard();

  return (
    <header className="z-[54] border-b border-[#dfe1e6] bg-[#fafbfc]/95 backdrop-blur-sm xl:sticky xl:top-0">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 md:flex-row md:items-start md:justify-between md:gap-8 md:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <nav className="text-[12px] font-medium text-[#5e6c84]" aria-label="Breadcrumb">
            <span>Spaces</span>
            <span className="px-2 text-[#8993a4]">/</span>
            <span>{activeWorkspaceName}</span>
            <span className="px-2 text-[#8993a4]">/</span>
            <span className="font-semibold text-[#172b4d]">Sprint 1 · Scrum board</span>
          </nav>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#172b4d] md:text-2xl">
            Agile board · Kanban
          </h1>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex rounded-md bg-[#deebff] px-3 py-1.5 text-[13px] font-semibold text-[#0747a6] ring-[0.0625rem] ring-[#0747a6]/45">
              Board
            </span>
            <button
              type="button"
              disabled
              title="Placeholder for assignment scope"
              className="cursor-not-allowed rounded-md border border-transparent px-3 py-1.5 text-[13px] font-semibold text-[#a5adba]"
            >
              List (later)
            </button>
          </div>
        </div>

        <div className="w-full shrink-0 md:w-96 md:max-w-md">
          <label
            htmlFor="board-search"
            className="block text-[11px] font-semibold uppercase tracking-wide text-[#5e6c84]"
          >
            Search issues (title)
          </label>
          <input
            id="board-search"
            type="search"
            value={filters.quickQuery}
            onChange={(e) => setFilters((f) => ({ ...f, quickQuery: e.target.value }))}
            placeholder="Filter stories by summary text…"
            className="mt-2 w-full rounded-md border border-[#dfe1e6] bg-white px-3 py-2.5 text-[15px] text-[#172b4d] placeholder:text-[#a5adba] shadow-sm focus-visible:border-[#4c9aff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c9aff]"
          />
        </div>
      </div>
    </header>
  );
}
