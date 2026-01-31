"use client";

import useSWR from "swr";
import Panel from "@/components/shepherd/Panel";
import FormationMetrics from "@/components/shepherd/FormationMetrics";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function LeaderPage() {
  // Demo: leaderId is seeded already
  const leaderId = "demo-leader-id";

  const { data, isLoading, error } = useSWR(
    `/api/shepherd/dashboard?leaderId=${leaderId}`,
    fetcher
  );

  if (isLoading) return <div className="p-6">Loading leader dashboard…</div>;
  if (error) return <div className="p-6">Error loading dashboard.</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Leader Dashboard</h1>

      <Panel title="Formation Overview">
        <FormationMetrics metrics={data?.metrics} />
      </Panel>

      <Panel title="Next Steps">
        <div className="text-sm text-gray-700">
          This is the leader-facing view (demo skeleton). Next we’ll add:
          personal assignments, check-in history, trajectory snapshots, and a
          gentle “next faithful step.”
        </div>
      </Panel>
    </div>
  );
}
