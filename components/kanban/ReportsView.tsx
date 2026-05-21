"use client";

import { useMemo } from "react";
import { COLUMN_IDS, COLUMN_LABELS, type Priority } from "@/lib/types";
import { useBoard } from "@/context/BoardContext";
import AppViewHeader from "./AppViewHeader";

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-lg border border-[#dfe1e6] bg-white p-4 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5e6c84]">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-[#172b4d]">{value}</p>
      {hint ? <p className="mt-1 text-[12px] text-[#8993a4]">{hint}</p> : null}
    </div>
  );
}

export default function ReportsView() {
  const { columns, hydrated } = useBoard();

  const stats = useMemo(() => {
    const flat = COLUMN_IDS.flatMap((id) => columns[id]);
    const byCol = Object.fromEntries(COLUMN_IDS.map((id) => [id, columns[id].length])) as Record<
      (typeof COLUMN_IDS)[number],
      number
    >;
    const byPri: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
    for (const t of flat) byPri[t.priority] += 1;

    const assigneeCounts = new Map<string, number>();
    for (const t of flat) {
      const a = t.assignee.trim() || "(Unassigned)";
      assigneeCounts.set(a, (assigneeCounts.get(a) ?? 0) + 1);
    }
    const topAssignees = [...assigneeCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return { total: flat.length, byCol, byPri, topAssignees };
  }, [columns]);

  if (!hydrated) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-[14px] font-medium text-[#5e6c84]">
        Loading reports…
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-12">
      <AppViewHeader
        segmentLabel="Reports"
        title="Sprint health (lightweight)"
        description="Summary counts for the active workspace only — no external analytics."
      />
      <div className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 md:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total issues" value={stats.total} />
          <StatCard label="To do" value={stats.byCol.todo} hint={COLUMN_LABELS.todo} />
          <StatCard label="In progress" value={stats.byCol.inProgress} />
          <StatCard label="Done" value={stats.byCol.done} />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section className="rounded-lg border border-[#dfe1e6] bg-white p-5 shadow-sm">
            <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#5e6c84]">
              By priority
            </h2>
            <ul className="mt-4 space-y-3 text-[14px]">
              {(["high", "medium", "low"] as const).map((p) => (
                <li key={p} className="flex justify-between border-b border-[#ebecf0] pb-2 last:border-0">
                  <span className="font-medium capitalize text-[#172b4d]">{p}</span>
                  <span className="tabular-nums text-[#5e6c84]">{stats.byPri[p]}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#dfe1e6] bg-white p-5 shadow-sm">
            <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[#5e6c84]">
              Issues per assignee
            </h2>
            {stats.topAssignees.length === 0 ? (
              <p className="mt-6 text-[14px] text-[#a5adba]">No issues yet.</p>
            ) : (
              <ul className="mt-4 space-y-3 text-[14px]">
                {stats.topAssignees.map(([name, n]) => (
                  <li key={name} className="flex justify-between gap-4 border-b border-[#ebecf0] pb-2 last:border-0">
                    <span className="min-w-0 truncate font-medium text-[#172b4d]" title={name}>
                      {name}
                    </span>
                    <span className="shrink-0 tabular-nums text-[#5e6c84]">{n}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
