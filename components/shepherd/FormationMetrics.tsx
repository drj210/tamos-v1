"use client";

type FormationMetricsProps = {
  metrics?: {
    formationScore?: number;
    sessionsThisWeek?: number;
    streakDays?: number;
  };
};

export default function FormationMetrics({ metrics }: FormationMetricsProps) {
  const formationScore = metrics?.formationScore ?? 0;
  const sessionsThisWeek = metrics?.sessionsThisWeek ?? 0;
  const streakDays = metrics?.streakDays ?? 0;

  return (
    <div className="border rounded-lg p-3 bg-white shadow-sm">
      <div className="font-medium text-sm">Formation metrics</div>

      <div className="mt-2 grid grid-cols-3 gap-3">
        <div>
          <div className="text-xs text-gray-500">Score</div>
          <div className="text-lg font-semibold">{formationScore}</div>
        </div>

        <div>
          <div className="text-xs text-gray-500">This week</div>
          <div className="text-lg font-semibold">{sessionsThisWeek}</div>
        </div>

        <div>
          <div className="text-xs text-gray-500">Streak</div>
          <div className="text-lg font-semibold">{streakDays}</div>
        </div>
      </div>
    </div>
  );
}
