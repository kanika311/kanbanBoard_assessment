import {
  STORAGE_KEY_LEGACY,
  STORAGE_KEY_V2,
  type ColumnsState,
  type Filters,
  type KanbanPersistedV2,
  type Task,
  type WorkspaceSnapshot,
} from "./types";

export const DEFAULT_FILTERS: Filters = { priority: "all", assignee: "", quickQuery: "" };

const DEMO: ColumnsState = {
  todo: [
    { id: "seed-1", title: "Define sprint goals", priority: "high", assignee: "Sam Rivera" },
    { id: "seed-2", title: "Gather UI feedback screenshots", priority: "medium", assignee: "Jordan Kim" },
  ],
  inProgress: [
    { id: "seed-3", title: "Wire drag-drop for workflow columns", priority: "high", assignee: "Sam Rivera" },
  ],
  done: [{ id: "seed-4", title: "Document approach in README", priority: "low", assignee: "Alex Chen" }],
};

const DEFAULT_WS_ID = "ws-pp";

export const DEFAULT_PERSISTED: KanbanPersistedV2 = {
  version: 2,
  activeWorkspaceId: DEFAULT_WS_ID,
  workspaces: [
    {
      id: DEFAULT_WS_ID,
      name: "PP Workspace",
      columns: DEMO,
      filters: { ...DEFAULT_FILTERS },
    },
  ],
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isTask(x: unknown): x is Task {
  return (
    isRecord(x) &&
    typeof x.id === "string" &&
    typeof x.title === "string" &&
    typeof x.assignee === "string" &&
    (x.priority === "low" || x.priority === "medium" || x.priority === "high")
  );
}

function isColumnsState(x: unknown): x is ColumnsState {
  if (!isRecord(x)) return false;
  const { todo, inProgress, done } = x;
  if (!Array.isArray(todo) || !Array.isArray(inProgress) || !Array.isArray(done)) return false;
  return todo.every(isTask) && inProgress.every(isTask) && done.every(isTask);
}

function isFilters(v: unknown): v is Filters {
  if (!isRecord(v)) return false;
  const p = v.priority;
  return (
    (p === "all" || p === "low" || p === "medium" || p === "high") &&
    typeof v.assignee === "string" &&
    typeof v.quickQuery === "string"
  );
}

function isWorkspaceSnapshot(x: unknown): x is WorkspaceSnapshot {
  return (
    isRecord(x) &&
    typeof x.id === "string" &&
    typeof x.name === "string" &&
    isColumnsState(x.columns) &&
    isFilters(x.filters)
  );
}

/** Fix broken persisted data; fall back to factory default if unusable. */
export function normalizePersisted(data: KanbanPersistedV2): KanbanPersistedV2 {
  if (!data.workspaces?.length) return structuredClone(DEFAULT_PERSISTED);
  const ids = new Set(data.workspaces.map((w) => w.id));
  if (!ids.has(data.activeWorkspaceId)) {
    return {
      ...data,
      activeWorkspaceId: data.workspaces[0].id,
    };
  }
  return data;
}

export function parsePersistedV2(raw: string): KanbanPersistedV2 | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== 2) return null;
    const activeWorkspaceId = data.activeWorkspaceId;
    const workspaces = data.workspaces;
    if (typeof activeWorkspaceId !== "string" || !Array.isArray(workspaces)) return null;
    if (!workspaces.every(isWorkspaceSnapshot)) return null;
    return normalizePersisted({
      version: 2,
      activeWorkspaceId,
      workspaces,
    });
  } catch {
    return null;
  }
}

/** Parse legacy flat `ColumnsState` JSON (assignment v1). */
export function safeParseColumnsLegacy(raw: string | null): ColumnsState | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    return isColumnsState(data) ? data : null;
  } catch {
    return null;
  }
}

export function migrateLegacyV1Board(columns: ColumnsState): KanbanPersistedV2 {
  return {
    version: 2,
    activeWorkspaceId: DEFAULT_WS_ID,
    workspaces: [
      {
        id: DEFAULT_WS_ID,
        name: "PP Workspace",
        columns,
        filters: { ...DEFAULT_FILTERS },
      },
    ],
  };
}

/** First-load: v2 → else v1 columns → else factory default. */
export function loadPersistedFromStorage(): KanbanPersistedV2 {
  if (typeof window === "undefined") return structuredClone(DEFAULT_PERSISTED);

  const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
  if (rawV2) {
    const p = parsePersistedV2(rawV2);
    if (p) return p;
  }

  const rawV1 = localStorage.getItem(STORAGE_KEY_LEGACY);
  const v1cols = safeParseColumnsLegacy(rawV1);
  if (v1cols) return migrateLegacyV1Board(v1cols);

  return structuredClone(DEFAULT_PERSISTED);
}

export { STORAGE_KEY_V2, STORAGE_KEY_LEGACY };
