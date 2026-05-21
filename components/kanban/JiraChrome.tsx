"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { useBoard } from "@/context/BoardContext";

/**
 * Jira-inspired shell: navy workspace rail + main canvas gradient.
 */
export default function JiraChrome({ children }: { children: ReactNode }) {
  const {
    workspaces,
    activeWorkspaceId,
    activeWorkspaceName,
    setActiveWorkspace,
    createWorkspace,
    hydrated,
  } = useBoard();

  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const nameFieldId = useId();
  const pathname = usePathname();

  const linkClass = (href: string) => {
    const active =
      href === "/"
        ? pathname === "/" || pathname === ""
        : pathname === href;
    return [
      "flex w-full items-center rounded-md px-3 py-[11px] text-left text-[13px] font-semibold transition",
      active
        ? "bg-black/[0.5] text-white shadow-inner ring-[0.0625rem] ring-white/[0.32] backdrop-blur-sm"
        : "text-white/88 hover:bg-white/10 hover:text-white",
    ].join(" ");
  };

  return (
    <div className="flex min-h-dvh bg-[var(--jira-shell)]">
      <aside
        aria-label="Workspace"
        className="hidden w-[228px] shrink-0 flex-col border-r border-black/30 bg-[#0747a6] px-4 pb-20 pt-8 text-[#deebff] shadow-[12px_0_40px_-16px_rgb(0_0_0_/_45%)] xl:flex"
      >
        <div>
          <div className="text-lg font-bold tracking-tight text-white">
            {hydrated ? activeWorkspaceName : "PP Workspace"}
          </div>
          <p className="mt-2 text-[12px] font-medium leading-relaxed">
            Pilates teacher training (assignment sprint)
          </p>

          <p className="mt-10 text-[11px] font-semibold uppercase tracking-wide text-[#b3d4ff]/90">
            Workspaces
          </p>
          <ul className="mt-2 space-y-1.5" role="list">
            {workspaces.map((w) => {
              const active = w.id === activeWorkspaceId;
              return (
                <li key={w.id}>
                  <button
                    type="button"
                    onClick={() => setActiveWorkspace(w.id)}
                    className={[
                      "w-full rounded-md px-3 py-2 text-left text-[13px] font-medium transition",
                      active
                        ? "bg-white/[0.2] font-semibold text-white shadow-inner ring-[0.0625rem] ring-white/[0.28]"
                        : "text-white/85 hover:bg-white/10 hover:text-white",
                    ].join(" ")}
                  >
                    {w.name}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4">
            {!creating ? (
              <button
                type="button"
                className="w-full cursor-pointer rounded-md border border-white/[0.45] bg-white/10 px-3 py-[11px] text-left text-[12px] font-bold text-white shadow-[0_4px_12px_rgb(0_0_0_/_28%)] transition hover:bg-white/[0.16] hover:text-white active:translate-y-[0.5px]"
                onClick={() => {
                  setCreating(true);
                  setNewName("");
                }}
              >
                + Create workspace
              </button>
            ) : (
              <form
                className="rounded-md border border-white/35 bg-black/20 p-2 shadow-inner"
                onSubmit={(e) => {
                  e.preventDefault();
                  createWorkspace(newName);
                  setNewName("");
                  setCreating(false);
                }}
              >
                <label htmlFor={nameFieldId} className="sr-only">
                  New workspace name
                </label>
                <input
                  id={nameFieldId}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name (optional)"
                  className="w-full rounded border border-white/25 bg-white/95 px-2 py-1.5 text-[13px] text-[#172b4d] placeholder:text-[#6b778c] focus:border-[#4c9aff] focus:outline-none focus:ring-2 focus:ring-[#4c9aff]"
                  autoFocus
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded bg-[#0052cc] px-2 py-1.5 text-[12px] font-bold text-white hover:bg-[#0747a6]"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    className="rounded px-2 py-1.5 text-[12px] font-semibold text-white/80 hover:bg-white/10"
                    onClick={() => {
                      setCreating(false);
                      setNewName("");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <nav className="mt-10 space-y-3 text-[13px]" aria-label="Primary">
          <Link href="/" className={linkClass("/")}>
            <span className="text-[var(--accent-gold)]">◇ </span> Board · Scrum
          </Link>
          <Link href="/backlog" className={linkClass("/backlog")}>
            Backlog
          </Link>
          <Link href="/reports" className={linkClass("/reports")}>
            Reports
          </Link>
        </nav>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[linear-gradient(178deg,var(--surface-strong,_#eaeef9)_92px,var(--surface,_#e4eaf5)_760px,var(--surface)_100%)]">
        {children}
      </div>
    </div>
  );
}
