"use client";

import { useBoard } from "@/context/BoardContext";

/** Shared top bar for Backlog / Reports (board keeps {@link BoardTopRail} + toolbar). */
export default function AppViewHeader({
  segmentLabel,
  title,
  description,
}: {
  segmentLabel: string;
  title: string;
  description?: string;
}) {
  const { activeWorkspaceName } = useBoard();

  return (
    <header className="z-[54] border-b border-[#dfe1e6] bg-[#fafbfc]/95 backdrop-blur-sm xl:sticky xl:top-0">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-1 px-4 py-4 md:px-6 lg:px-8">
        <nav className="text-[12px] font-medium text-[#5e6c84]" aria-label="Breadcrumb">
          <span>Spaces</span>
          <span className="px-2 text-[#8993a4]">/</span>
          <span className="max-w-[200px] truncate" title={activeWorkspaceName}>
            {activeWorkspaceName}
          </span>
          <span className="px-2 text-[#8993a4]">/</span>
          <span className="font-semibold text-[#172b4d]">{segmentLabel}</span>
        </nav>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#172b4d] md:text-2xl">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-[14px] leading-relaxed text-[#5e6c84]">{description}</p>
        ) : null}
      </div>
    </header>
  );
}
