# Kanban sprint board — assignment submission

Next.js App Router prototype of a **Jira-inspired Kanban**: three workflow columns, draggable/reorderable task cards, priority + assignee filters, **persistent** state, **undo**, and tactile UI feedback aimed at reviewer evaluation of structure, correctness, edge cases, and maintainability.

---

## Table of contents

1. [How to run (working locally)](#how-to-run-working-locally)  
2. [What evaluators asked for → where it lives](#what-evaluators-asked-for--where-it-lives)  
3. [How the application is structured](#how-the-application-is-structured)  
4. [Task movement and ordering (correct behaviour)](#task-movement-and-ordering-correct-behaviour)  
5. [Edge cases and how they are handled](#edge-cases-and-how-they-are-handled)  
6. [Interactive UI (what feels “alive”)](#interactive-ui-what-feels-alive)  
7. [Understanding, extending, and maintaining the code](#understanding-extending-and-maintaining-the-code)  
8. [Submission (GitHub / zip)](#submission-github--zip)  
9. [Scripts](#scripts)

---

## How to run (working locally)

**Prerequisites**

- **Node.js 20+** (LTS recommended; matches Next 16 tooling expectations).
- **npm** (ships with Node).

**Install and dev server**

```bash
cd assignment
npm install
npm run dev
```

Open **http://localhost:3000** — the board hydrates client-side, pulls from `localStorage` if valid, otherwise shows seeded demo tasks.

**Production check (optional)**

```bash
npm run build
npm start
```

**Lint**

```bash
npm run lint
```

No `.env` file is required: state is entirely **client-side + localStorage** for this assignment scope.

---

## What evaluators asked for → where it lives

| Criterion | How this repo addresses it |
|-----------|----------------------------|
| **Clear structure** | Layered **`lib/`** (pure logic), **`context/`** (React state + side effects), **`components/kanban/`** (UI), **`app/`** (routes). See [structure](#how-the-application-is-structured). |
| **Task movement & ordering** | Single entry point **`applyKanbanDrag`** in `lib/boardUtils.ts` — same-column **`arrayMove`**, cross-column splice + insert by target id. See [movement](#task-movement-and-ordering-correct-behaviour). |
| **Edge cases** | Documented in [edge cases](#edge-cases-and-how-they-are-handled) (filters + drag, rapid moves, empty columns, modal + undo, bad storage, etc.). |
| **Understandable / extendable code** | Pure functions for board transforms; context thin; typed `Task`, `ColumnsState`; README [extension hooks](#understanding-extending-and-maintaining-the-code). |

---

## How the application is structured

### High-level layering

```
app/
├── layout.tsx          Root layout + metadata
├── (app)/layout.tsx    BoardProvider + JiraChrome shell (all main routes)
├── (app)/page.tsx      Kanban board
├── (app)/backlog/page.tsx   Backlog list (all issues by status)
├── (app)/reports/page.tsx   Summary metrics for workspace
├── globals.css         Theme tokens + keyframe helpers (toast, dialog, columns)

components/kanban/      ← All board UI (by feature slice)
├── KanbanApp.tsx       (Optional) BoardAppShell + board — same as `(app)` layout
├── BoardAppShell.tsx   BoardProvider + JiraChrome for routed pages
├── AppViewHeader.tsx   Top bar for Backlog / Reports
├── BacklogView.tsx     Full issue list grouped by column
├── ReportsView.tsx     Counts: status, priority, assignees
├── KanbanBoard.tsx     DndContext, drag overlay, toolbar, dialogs, hydration gate
├── KanbanToolbar.tsx   Filters (priority, assignee), Undo, New task
├── BoardColumn.tsx     Droppable column + SortableContext for visible task ids
├── TaskCard.tsx        Sortable card (title, priority, assignee, actions)
└── TaskDialog.tsx      Create / edit modal (title required)

context/
└── BoardContext.tsx    workspaces (switch / create) + per-workspace columns & filters + undo + persist v2

lib/
├── types.ts            ColumnId union, Task, ColumnsState, Filters, workspace persist types
├── persistKanban.ts    Load/save v2 payload, migrate legacy v1 `localStorage`
├── boardUtils.ts       applyKanbanDrag, filterTasks, mutations, droppable id helpers
└── taskVisual.ts       Priority badge/bar styles shared by card + drag preview
```

**Why this shape**

- **`lib/boardUtils.ts`** avoids embedding drag math inside React components, so **`applyKanbanDrag` is unit-testable in principle** and easy to reason about without the DOM.
- **`BoardContext`** owns **when** snapshots are taken for Undo and **when** `localStorage` syncs — one place for “user changed data”.
- **`components/kanban/`** mirrors user-facing areas (toolbar vs column vs card vs dialog) so a reviewer can navigate by feature.

### Data flow (mental model)

1. **Source of truth** = the **active workspace’s** `columns: Record<ColumnId, Task[]>` — order inside each array **is** the vertical order on that board. Other workspaces stay in `localStorage` and load when selected (separate tasks per workspace).
2. **Filters** = per-workspace view model: they compute which `task.id`s are **visible** per column; they do **not** delete or reorder stored tasks.
3. **Drag end** → `applyKanbanDrag(columns, activeId, overId)` → if it returns a new state → **commit** (push undo snapshot, `setState`, persist).
4. **Persistence** = workspaces + active id under **`assignment-kanban-v2`** after hydration; legacy flat columns in **`assignment-kanban-v1`** are **migrated once** on load (`lib/persistKanban.ts`).

---

## Task movement and ordering (correct behaviour)

### Representation

- Each column (`todo`, `inProgress`, `done`) holds an **ordered array of `Task` objects**.
- Reordering within a lane = permuting that array; moving across lanes = remove from source array, insert into destination array at the index implied by the drop target.

### Integration with `@dnd-kit`

- **`SortableContext`** receives the list of **visible** task ids in that column (when filters hide some cards, only visible ids participate in sortable collisions — underlying order in state is untouched).
- **Column droppable ids** use the **`__col__` + `columnId`** pattern (`columnDroppableId` / `parseColumnDroppable` in `lib/boardUtils.ts`) so empty regions of a lane still receive drops.

### `applyKanbanDrag` outcomes (explicit cases)

Handled in **`lib/boardUtils.ts` → `applyKanbanDrag`**:

| Drop target (`overId`) | Effect |
|------------------------|--------|
| **Another task id, same column** | `arrayMove` on full column list (`@dnd-kit/sortable` utility) — preserves global order semantics. |
| **Another task id, different column** | Splice active task out of source, insert **before** the hovered task in destination (or append if lookup fails safely). |
| **Column chrome** (`__col__…`) — **same lane** | Move active task **to bottom** of that column (explicit “park at end” affordance when hitting empty-ish zone). |
| **Column chrome** — **other lane** | Remove from source, **push** to bottom of destination. |
| **`overId` missing / identical to active** | No-op (`null`), state unchanged → avoids spurious Undo entries. |

This keeps **movement** and **ordering** deterministic: each successful drag corresponds to exactly one reducer-style update derived from IDs, not fragile pixel positions.

---

## Edge cases and how they are handled

| Scenario | Behaviour |
|----------|------------|
| **Rapid consecutive drags** | Each **`onDragEnd`** runs synchronously against latest `columns` ref snapshot; Undo stack stores chronological snapshots (capped ~55). Fast finger-input produces one Undo per gesture, in reverse order — no merging, which stays predictable. |
| **Empty columns** | Column surfaces remain **droppable** (`__col__` id). Empty placeholder copy invites drop or “New task”. |
| **Filtering while moving** | Sortable items = **filtered subset**; full state still holds hidden tasks. User can still move visible cards; filters do not mutate storage. **Clear filters** restores full visibility. |
| **Edit then immediately move** | Edit commits through `updateTask` (pushes Undo); drag uses same task `id` — location lookup by id remains valid. |
| **Delete with filters active** | Delete resolves by **task id** from full state; hidden tasks are deletable if their card is visible or if user clears filters to find them. |
| **Invalid / corrupt `localStorage`** | v2 + legacy v1 parsers validate shape; on failure, fall back to **seeded demo** workspace — app still boots. |
| **SSR vs client** | Board reads storage only **after mount** (`hydrated` gate) so server HTML and client first paint don’t fight; brief skeleton UI. |
| **Undo & text fields** | **⌘/Ctrl+Z** for Undo is ignored while focus is inside inputs / contenteditable or while the task dialog is open, so it does not steal browser “undo typing”. |
| **Quota / private mode storage** | `try/catch` around `localStorage.setItem` — silent no-op on failure. |

---

## Interactive UI (what feels “alive”)

These are intentional affordances for **reviewer perception of polish** (without adding a second state library):

- **Drag overlay** — tilted card preview with priority + assignee; matches shared visual tokens from `lib/taskVisual.ts`.
- **Lane feedback** — while dragging, the hovered column **gains emphasis**; others **dim slightly** so the drop target reads clearly.
- **Coach line** — short hint near the bottom during drag (reorder vs cross-lane).
- **Toasts** — brief confirmation after create/update from the modal.
- **Skeleton** — staggered pulse placeholders during hydration instead of a blank screen.
- **Toolbar** — gradient primary/secondary actions, keyboard hint for Undo next to the description.
- **Modal** — entrance animation (`animate-dialog-panel`), backdrop blur, scroll lock, Escape to close.
- **Reduced motion** — `prefers-reduced-motion` in `globals.css` short-circuits long transitions/animations for accessibility.

---

## Understanding, extending, and maintaining the code

### Where to change what

| Goal | Start here |
|------|------------|
| Add a **fourth column** | `lib/types.ts` (`ColumnId`, `COLUMN_IDS`, `ColumnsState`), `boardUtils` column loops, UI labels, **migration**: extend `safeParseColumns` or accept missing keys defaulting to `[]`. |
| Add **task fields** (e.g. due date) | Extend `Task` in `types.ts`, forms in `TaskDialog.tsx`, card display in `TaskCard.tsx`, validation in `safeParseColumns`. |
| Replace **localStorage** with an API | Keep `applyKanbanDrag` / mutations; swap persistence in `BoardContext` (`useEffect` save + initial load) for `fetch` + optimistic UI. |
| **Redo** | Push “current” to a second stack on Undo, or store command objects — not implemented to keep scope contained. |

### Conventions used

- **Pure functions** for board transforms (`lib/boardUtils.ts`) — easier to test and to call from future server actions.
- **IDs** — `crypto.randomUUID()` for new tasks; stable across moves.
- **TypeScript** — `ColumnId`/`Task`/`ColumnsState` at boundaries reduce stringly-typed bugs.
- **No global drag state outside dnd-kit** except `activeTaskId` for UX — avoids sync bugs.

---

## Submission (GitHub / zip)

**Suggested submission bundle**

1. **Push this folder** (`assignment/` as repo root — or subtree) to **GitHub** as a **public or private repo** per your instructor’s rules.  
2. In your write-up / LMS field, paste the **HTTPS clone URL**, e.g. `https://github.com/<you>/kanban-assignment.git`.  
3. Optionally add a **hosted demo** (Vercel “Import Git Repository”) — not required unless specified.

**What reviewers typically open**

- This **`README.md`** (setup + rationale).  
- **`lib/boardUtils.ts`** for drag logic.  
- **`context/BoardContext.tsx`** for persistence + undo.

**Zip alternative** (if email submission only):

```bash
# from repo parent, excluding heavy dirs
tar --exclude='node_modules' --exclude='.next' -czvf kanban-assignment.tar.gz assignment
```

---

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server at `http://localhost:3000` |
| `npm run build` | Production build |
| `npm run start` | Serve production build locally |
| `npm run lint` | ESLint |

---

## Licence / notes

- Assignment scaffold: Next.js starter; Kanban-specific code authored for coursework as described above.
- If you reuse seed task copy, customise names before publishing publicly.
