import { arrayMove } from "@dnd-kit/sortable";
import type { ColumnsState, ColumnId, Filters, Priority, Task } from "./types";

export function cloneColumns(state: ColumnsState): ColumnsState {
  return structuredClone(state);
}

export function findTaskLocation(
  cols: ColumnsState,
  taskId: string,
): { columnId: ColumnId; index: number } | undefined {
  for (const col of ["todo", "inProgress", "done"] as const) {
    const idx = cols[col].findIndex((t) => t.id === taskId);
    if (idx !== -1) return { columnId: col, index: idx };
  }
  return undefined;
}

export function filterTasks<T extends { priority: Priority; assignee: string; title: string }>(
  tasks: T[],
  filters: Filters,
): T[] {
  return tasks.filter((t) => {
    if (filters.priority !== "all" && t.priority !== filters.priority) return false;
    if (filters.assignee.trim()) {
      if (!t.assignee.toLowerCase().includes(filters.assignee.trim().toLowerCase())) return false;
    }
    const q = filters.quickQuery.trim().toLowerCase();
    if (q.length > 0 && !t.title.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function collectAssignees(columns: ColumnsState): string[] {
  const s = new Set<string>();
  for (const col of ["todo", "inProgress", "done"] as const) {
    for (const t of columns[col]) {
      const a = t.assignee.trim();
      if (a) s.add(a);
    }
  }
  return Array.from(s).sort((a, b) => a.localeCompare(b));
}

const COL_PREFIX = "__col__";

export function columnDroppableId(columnId: ColumnId): string {
  return `${COL_PREFIX}${columnId}`;
}

export function parseColumnDroppable(id: string): ColumnId | null {
  if (!id.startsWith(COL_PREFIX)) return null;
  const rest = id.slice(COL_PREFIX.length);
  if (rest === "todo" || rest === "inProgress" || rest === "done") return rest;
  return null;
}

export function findTaskById(columns: ColumnsState, id: string): Task | undefined {
  const loc = findTaskLocation(columns, id);
  if (!loc) return undefined;
  return columns[loc.columnId][loc.index];
}

/**
 * Drag-end resolution: reorder within a column or move across columns using full board state.
 */
export function applyKanbanDrag(
  columns: ColumnsState,
  activeId: string,
  overId: string | undefined,
): ColumnsState | null {
  if (!overId || activeId === overId) return null;

  const next = cloneColumns(columns);
  const loc = findTaskLocation(next, activeId);
  if (!loc) return null;

  const overCol = parseColumnDroppable(overId);

  if (overCol) {
    /** Dropped onto column chrome (empty zone) */
    if (loc.columnId === overCol) {
      /** Move card to bottom of same column */
      const list = next[loc.columnId];
      const ids = list.map((t) => t.id);
      const oldIndex = ids.indexOf(activeId);
      const newIndex = list.length - 1;
      if (oldIndex === -1 || oldIndex === newIndex) return null;
      next[overCol] = arrayMove(list, oldIndex, newIndex);
      return next;
    }
    const fromList = next[loc.columnId];
    const fi = fromList.findIndex((t) => t.id === activeId);
    if (fi === -1) return null;
    const [task] = fromList.splice(fi, 1);
    next[overCol].push(task);
    return next;
  }

  const destLoc = findTaskLocation(next, overId);
  if (!destLoc) return null;

  if (loc.columnId === destLoc.columnId) {
    const list = next[loc.columnId];
    const ids = list.map((t) => t.id);
    const oldIndex = ids.indexOf(activeId);
    const newIndex = ids.indexOf(overId);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return null;
    next[loc.columnId] = arrayMove(list, oldIndex, newIndex);
    return next;
  }

  const fromList = next[loc.columnId];
  const toList = next[destLoc.columnId];
  const fi = fromList.findIndex((t) => t.id === activeId);
  if (fi === -1) return null;
  const [task] = fromList.splice(fi, 1);
  const insertIdx = toList.findIndex((t) => t.id === overId);
  if (insertIdx === -1) toList.push(task);
  else toList.splice(insertIdx, 0, task);

  return next;
}

export function addTask(
  columns: ColumnsState,
  columnId: ColumnId,
  task: Omit<Task, "id"> & { id?: string },
): ColumnsState {
  const next = cloneColumns(columns);
  const id = task.id ?? crypto.randomUUID();
  const payload: Task = {
    id,
    title: task.title.trim(),
    priority: task.priority,
    assignee: task.assignee.trim(),
  };
  next[columnId].push(payload);
  return next;
}

export function updateTask(
  columns: ColumnsState,
  taskId: string,
  patch: Partial<Pick<Task, "title" | "priority" | "assignee">>,
): ColumnsState | null {
  const next = cloneColumns(columns);
  const loc = findTaskLocation(next, taskId);
  if (!loc) return null;
  const t = next[loc.columnId][loc.index];
  next[loc.columnId][loc.index] = {
    ...t,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : t.title,
    assignee: patch.assignee !== undefined ? patch.assignee.trim() : t.assignee,
  };
  return next;
}

export function deleteTask(columns: ColumnsState, taskId: string): ColumnsState | null {
  const next = cloneColumns(columns);
  const loc = findTaskLocation(next, taskId);
  if (!loc) return null;
  next[loc.columnId].splice(loc.index, 1);
  return next;
}
