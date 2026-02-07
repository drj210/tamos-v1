"use client";

type Alert = {
  id: string;
  title: string;
  message?: string;
  severity?: "low" | "yellow" | "amber" | "red";
  createdAt?: string;
};

function badge(sev?: string) {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border";
  switch (sev) {
    case "red":
      return `${base} bg-red-50 text-red-700 border-red-200`;
    case "amber":
      return `${base} bg-amber-50 text-amber-800 border-amber-200`;
    case "yellow":
      return `${base} bg-yellow-50 text-yellow-800 border-yellow-200`;
    default:
      return `${base} bg-gray-50 text-gray-700 border-gray-200`;
  }
}

function parseSignals(message?: string): string[] {
  if (!message) return [];
  const idx = message.indexOf("{");
  if (idx === -1) return [];
  try {
    const obj = JSON.parse(message.slice(idx));
    const signals = obj?.signals;
    return Array.isArray(signals) ? signals : [];
  } catch {
    return [];
  }
}

export default function AlertCard({ alert }: { alert: Alert }) {
  const signals = parseSignals(alert.message);
  const when = alert.createdAt ? new Date(alert.createdAt) : null;

  return (
    <div className="rounded-2xl bg-white border shadow-sm p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="font-semibold">{alert.title}</div>
          {when && (
            <div className="text-xs text-gray-500">
              {when.toLocaleString()}
            </div>
          )}
        </div>

        <span className={badge(alert.severity)}>
          {(alert.severity ?? "low").toUpperCase()}
        </span>
      </div>

      {signals.length > 0 ? (
        <div className="mt-3">
          <div className="text-xs font-semibold text-gray-600 mb-2">
            Signals
          </div>
          <div className="flex flex-wrap gap-2">
            {signals.map((s) => (
              <span
                key={s}
                className="text-xs rounded-full bg-gray-100 px-3 py-1"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      ) : (
        alert.message && (
          <div className="mt-3 text-sm text-gray-700">{alert.message}</div>
        )
      )}
    </div>
  );
}
