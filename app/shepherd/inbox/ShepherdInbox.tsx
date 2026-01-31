"use client";

import { useEffect, useState } from "react";
import AlertList from "./AlertList";
import AlertDetails from "./AlertDetails";

export default function ShepherdInbox() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/alerts")
      .then(res => res.json())
      .then(data => {
        setAlerts(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-6">Loading shepherd inbox…</div>;
  }

  if (alerts.length === 0) {
    return (
      <div className="p-6 text-gray-600">
        No active alerts. Continue praying and shepherding faithfully.
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <AlertList alerts={alerts} onSelect={setSelected} />
      {selected ? (
        <AlertDetails alert={selected} />
      ) : (
        <div className="flex-1 p-6 text-gray-500">
          Select an alert to view details.
        </div>
      )}
    </div>
  );
}
