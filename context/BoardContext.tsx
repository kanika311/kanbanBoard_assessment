"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  applyKanbanDrag,
  cloneColumns,
  addTask as addTaskRow,
  updateTask as patchTaskRow,
  deleteTask as removeTaskRow,
} from "@/lib/boardUtils";
import {
  DEFAULT_FILTERS,
  DEFAULT_PERSISTED,
  loadPersistedFromStorage,
} from "@/lib/persistKanban";
import { STORAGE_KEY_V2 } from "@/lib/types";
import type { ColumnId, ColumnsState, Filters, KanbanPersistedV2, Task, WorkspaceSnapshot } from "@/lib/types";

const EMPTY: ColumnsState = {
  todo: [],
  inProgress: [],
  done: [],
};

const MAX_UNDO = 55;

function mapActive(
  prev: KanbanPersistedV2,
  mapFn: (w: WorkspaceSnapshot) => WorkspaceSnapshot,
): KanbanPersistedV2 {
  const id = prev.activeWorkspaceId;
  return {
    ...prev,
    workspaces: prev.workspaces.map((w) => (w.id === id ? mapFn(w) : w)),
  };
}

type BoardApi = {
  columns: ColumnsState;
  filters: Filters;
  setFilters: (f: Filters | ((p: Filters) => Filters)) => void;
  hydrated: boolean;
  addTask: (columnId: ColumnId, task: Omit<Task, "id">) => void;
  updateTask: (taskId: string, patch: Partial<Pick<Task, "title" | "priority" | "assignee">>) => void;
  deleteTask: (taskId: string) => void;
  applyDrag: (activeId: string, overId: string | undefined) => void;
  undo: () => void;
  canUndo: boolean;
  workspaces: Array<{ id: string; name: string }>;
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  setActiveWorkspace: (id: string) => void;
  createWorkspace: (name?: string) => void;
};

const BoardContext = createContext<BoardApi | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<KanbanPersistedV2>(() =>
    structuredClone(DEFAULT_PERSISTED),
  );
  const [hydrated, setHydrated] = useState(false);
  const [undoDepth, setUndoDepth] = useState(0);
  const undoStack = useRef<ColumnsState[]>([]);
  const columnsRef = useRef<ColumnsState>(EMPTY);

  const activeWs = persisted.workspaces.find((w) => w.id === persisted.activeWorkspaceId);
  const columns = activeWs?.columns ?? EMPTY;
  const filters = activeWs?.filters ?? DEFAULT_FILTERS;

  columnsRef.current = columns;

  useEffect(() => {
    setPersisted(loadPersistedFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(persisted));
    } catch {
      /* quota / private mode */
    }
  }, [persisted, hydrated]);

  const pushHistory = useCallback(() => {
    undoStack.current.push(cloneColumns(columnsRef.current));
    if (undoStack.current.length > MAX_UNDO) undoStack.current.shift();
    setUndoDepth(undoStack.current.length);
  }, []);

  const setFilters = useCallback((updater: Filters | ((p: Filters) => Filters)) => {
    setPersisted((prev) =>
      mapActive(prev, (w) => ({
        ...w,
        filters: typeof updater === "function" ? updater(w.filters) : updater,
      })),
    );
  }, []);

  const commit = useCallback(
    (next: ColumnsState) => {
      pushHistory();
      setPersisted((prev) => mapActive(prev, (w) => ({ ...w, columns: next })));
    },
    [pushHistory],
  );

  const addTask = useCallback(
    (columnId: ColumnId, task: Omit<Task, "id">) => {
      if (!task.title.trim()) return;
      const next = addTaskRow(columnsRef.current, columnId, task);
      commit(next);
    },
    [commit],
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<Pick<Task, "title" | "priority" | "assignee">>) => {
      if (patch.title !== undefined && !patch.title.trim()) return;
      const next = patchTaskRow(columnsRef.current, taskId, patch);
      if (next) commit(next);
    },
    [commit],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const next = removeTaskRow(columnsRef.current, taskId);
      if (next) commit(next);
    },
    [commit],
  );

  const applyDrag = useCallback(
    (activeId: string, overId: string | undefined) => {
      const next = applyKanbanDrag(columnsRef.current, activeId, overId);
      if (next) commit(next);
    },
    [commit],
  );

  const undo = useCallback(() => {
    const prev = undoStack.current.pop();
    setUndoDepth(undoStack.current.length);
    if (prev) {
      setPersisted((p) => mapActive(p, (w) => ({ ...w, columns: prev })));
    }
  }, []);

  const canUndo = undoDepth > 0;

  const setActiveWorkspace = useCallback((id: string) => {
    setPersisted((prev) => {
      if (!prev.workspaces.some((w) => w.id === id)) return prev;
      return { ...prev, activeWorkspaceId: id };
    });
    undoStack.current = [];
    setUndoDepth(0);
  }, []);

  const createWorkspace = useCallback((name?: string) => {
    setPersisted((prev) => {
      const n = prev.workspaces.length + 1;
      const id = `ws-${Date.now()}`;
      const displayName = name?.trim() || `Workspace ${n}`;
      return {
        ...prev,
        activeWorkspaceId: id,
        workspaces: [
          ...prev.workspaces,
          {
            id,
            name: displayName,
            columns: cloneColumns(EMPTY),
            filters: { ...DEFAULT_FILTERS },
          },
        ],
      };
    });
    undoStack.current = [];
    setUndoDepth(0);
  }, []);

  const value = useMemo(
    () => ({
      columns,
      filters,
      setFilters,
      hydrated,
      addTask,
      updateTask,
      deleteTask,
      applyDrag,
      undo,
      canUndo,
      workspaces: persisted.workspaces.map((w) => ({ id: w.id, name: w.name })),
      activeWorkspaceId: persisted.activeWorkspaceId,
      activeWorkspaceName: activeWs?.name ?? "Workspace",
      setActiveWorkspace,
      createWorkspace,
    }),
    [
      columns,
      filters,
      setFilters,
      hydrated,
      addTask,
      updateTask,
      deleteTask,
      applyDrag,
      undo,
      canUndo,
      persisted.workspaces,
      persisted.activeWorkspaceId,
      activeWs?.name,
      setActiveWorkspace,
      createWorkspace,
    ],
  );

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
}

export function useBoard() {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error("useBoard must be used within BoardProvider");
  return ctx;
}
