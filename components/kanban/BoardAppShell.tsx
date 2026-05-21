"use client";

import type { ReactNode } from "react";
import { BoardProvider } from "@/context/BoardContext";
import JiraChrome from "./JiraChrome";

/** Shell: workspace persistence provider + Jira-style chrome + routed main area. */
export default function BoardAppShell({ children }: { children: ReactNode }) {
  return (
    <BoardProvider>
      <JiraChrome>{children}</JiraChrome>
    </BoardProvider>
  );
}
