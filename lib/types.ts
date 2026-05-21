/** Kanban workflow columns */
export type ColumnId = "todo" | "inProgress" | "done";

export const COLUMN_IDS: ColumnId[] = ["todo", "inProgress", "done"];

export const COLUMN_LABELS: Record<ColumnId, string> = {
  todo: "To do",
  inProgress: "In progress",
  done: "Done",
};

/** Task priority tier */
export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  assignee: string;
}

export type ColumnsState = Record<ColumnId, Task[]>;

export interface Filters {
  /** "all" = no restriction */
  priority: Priority | "all";
  /** "" = everyone */
  assignee: string;
  /** Case-insensitive substring on task title ("board search"). */
  quickQuery: string;
}

/** @deprecated Legacy flat columns payload — migrated to {@link STORAGE_KEY_V2} on load. */
export const STORAGE_KEY_LEGACY = "assignment-kanban-v1";

/** Single source of truth: workspaces + active id (see `KanbanPersistedV2`). */
export const STORAGE_KEY_V2 = "assignment-kanban-v2";

/** Kept for README / older docs mentioning `STORAGE_KEY`. */
export const STORAGE_KEY = STORAGE_KEY_LEGACY;

export interface WorkspaceSnapshot {
  id: string;
  name: string;
  columns: ColumnsState;
  filters: Filters;
}

export interface KanbanPersistedV2 {
  version: 2;
  activeWorkspaceId: string;
  workspaces: WorkspaceSnapshot[];
}
