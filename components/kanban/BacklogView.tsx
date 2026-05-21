"use client";

import { useMemo } from "react";
import { issueKeyForTask } from "@/lib/issueKey";
import { PRI_LABEL } from "@/lib/taskVisual";
import { COLUMN_IDS, COLUMN_LABELS, type ColumnId } from "@/lib/types";
import { useBoard } from "@/context/BoardContext";
import AppViewHeader from "./AppViewHeader";

export default function BacklogView() {
  const { columns, hydrated } = useBoard();

  const total = useMemo(
    () => COLUMN_IDS.reduce((n, id) => n + columns[id].length, 0),
    [columns],
  );

  if (!hydrated) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-[14px] font-medium text-[#5e6c84]">
        Loading backlog…
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-12">
      <AppViewHeader
        segmentLabel="Backlog"
        title="Issue backlog"
        description={`All ${total} issue${total === 1 ? "" : "s"} in this workspace, grouped by current status (same data as the board).`}
      />
      <div className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 md:px-6 lg:px-8">
        <div className="space-y-10">
          {COLUMN_IDS.map((columnId: ColumnId) => (
            <section key={columnId} aria-labelledby={`bl-${columnId}`}>
              <h2
                id={`bl-${columnId}`}
                className="border-b border-[#dfe1e6] pb-2 text-[13px] font-semibold uppercase tracking-wide text-[#5e6c84]"
              >
                {COLUMN_LABELS[columnId]} · {columns[columnId].length}
              </h2>
              <ul className="mt-3 divide-y divide-[#ebecf0] rounded-lg border border-[#dfe1e6] bg-white shadow-sm">
                {columns[columnId].length === 0 ? (
                  <li className="px-4 py-8 text-center text-[14px] text-[#a5adba]">No issues</li>
                ) : (
                  columns[columnId].map((task) => {
                    const p = PRI_LABEL[task.priority];
                    const key = issueKeyForTask(task.id);
                    return (
                      <li
                        key={task.id}
                        className="flex flex-wrap items-start justify-between gap-3 px-4 py-3 text-[#172b4d] hover:bg-[#fafbfc]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[12px] font-semibold text-[#5e6c84]">{key}</span>
                            <span
                              className={`rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${p.className}`}
                            >
                              {p.label}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[15px] font-semibold leading-snug">{task.title}</p>
                          <p className="mt-1 text-[13px] text-[#5e6c84]">
                            {task.assignee.trim() ? task.assignee : <span className="italic">Unassigned</span>}
                          </p>
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
