import { Suspense } from "react";
import FarmDashboardClient from "./FarmDashboardClient";

export default async function NodeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const nodeId = parseInt(id) || 1;

  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <FarmDashboardClient nodeId={nodeId} />
    </Suspense>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse pb-24 lg:pb-6">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="flex-1">
          <div className="h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-60 mt-1 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="h-7 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="h-52 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-44 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
