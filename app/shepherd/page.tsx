"use client";

import useSWR from "swr";
import Panel from "@/components/shepherd/Panel";
import AlertCard from "@/components/shepherd/AlertCard";
import FollowUpCard from "@/components/shepherd/FollowUpCard";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ShepherdPage() {
  const { data: me } = useSWR("/api/me", fetcher);
  const leaderId = me?.user?.id ?? "demo-shepherd-id";

  const { data, error, isLoading } = useSWR(
    `/api/shepherd/dashboard?leaderId=${leaderId}`,
    fetcher
  );

  if (isLoading) return <div>Loading shepherd inbox…</div>;
  if (error) return <div>Error loading inbox.</div>;

  const alerts = data?.alerts ?? [];
  const followUps = data?.followUps ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Shepherd Inbox</h1>
        <p className="text-gray-600">
          Alerts are prompts for care, not grades. The aim is presence, prayer,
          and the next faithful step.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Active Alerts">
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="text-sm text-gray-600">No active alerts.</div>
            ) : (
              alerts.map((a: any) => <AlertCard key={a.id} alert={a} />)
            )}
          </div>
        </Panel>

        <Panel title="Follow-ups">
          <div className="space-y-3">
            {followUps.length === 0 ? (
              <div className="text-sm text-gray-600">
                No follow-ups scheduled.
              </div>
            ) : (
              followUps.map((f: any) => <FollowUpCard key={f.id} alert={f} />)
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
