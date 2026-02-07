"use client";
import useSWR from "swr";

export default function PrayerDashboard() {
  const { data } = useSWR("/api/prayer/dashboard", url => fetch(url).then(r => r.json()), {
    refreshInterval: 30000
  });

  if (!data) return <div>Loading prayer wall...</div>;

  return (
    <div className="grid gap-4 p-6">
      {data.prayers.map((p: { id: string; category: string; description: string; urgency: string }) => (
        <div key={p.id} className="bg-white p-4 rounded-xl shadow">
          <h4 className="font-semibold">{p.category}</h4>
          <p className="text-sm mt-1">{p.description}</p>
          <span className={`badge badge-${p.urgency.toLowerCase()}`}>
            {p.urgency}
          </span>
        </div>
      ))}
    </div>
  );
}
