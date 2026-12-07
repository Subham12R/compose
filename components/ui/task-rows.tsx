"use client";

import { useState } from "react";

export function TaskRows({
  tasks,
  view = "capsules",
}: {
  tasks: readonly { id: string; title: string; status: "Running" | "Completed"; substeps?: readonly { label: string; value?: string }[] }[];
  view?: "capsules" | "list";
}) {
  const [openId, setOpenId] = useState<string | null>(tasks[1]?.id ?? null);

  return (
    <div className={view === "capsules" ? "space-y-2" : "divide-y divide-zinc-200/70"}>
      {tasks.map((task) => (
        <div key={task.id}>
          <button
            aria-expanded={task.substeps?.length ? openId === task.id : undefined}
            disabled={!task.substeps?.length}
            type="button"
            onClick={() => setOpenId(openId === task.id ? null : task.id)}
            className="bevel-surface flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs"
          >
            <span>{task.title}</span>
            <span className="font-mono text-[10px] text-zinc-500">{task.status}</span>
          </button>
          {openId === task.id && task.substeps?.map((step) => <div key={step.label} className="flex justify-between px-4 py-1 text-xs"><span>{step.label}</span><span>{step.value}</span></div>)}
        </div>
      ))}
    </div>
  );
}

export { TaskRowsDemo } from "@/components/showcase/ai-native-demos";
