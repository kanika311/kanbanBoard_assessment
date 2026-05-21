"use client";

import BoardAppShell from "./BoardAppShell";
import KanbanBoardInner from "./KanbanBoard";

/** @deprecated Prefer `BoardAppShell` in `app/(app)/layout.tsx` — kept for imports in docs. */
export default function KanbanApp() {
  return (
    <BoardAppShell>
      <KanbanBoardInner />
    </BoardAppShell>
  );
}
