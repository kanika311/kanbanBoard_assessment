import type { ReactNode } from "react";
import BoardAppShell from "@/components/kanban/BoardAppShell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <BoardAppShell>{children}</BoardAppShell>;
}
