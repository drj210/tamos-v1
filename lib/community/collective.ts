// lib/community/collective.ts

export type Trend = "improving" | "stable" | "declining" | "insufficient-data";

export type CollectiveIntel = {
  windowDays: number;
  totals: { checkIns: number };
  averages: {
    identityStability: number | null;
  };
  trends: {
    stability: Trend;
    connection: Trend;
  };
  connection: {
    isolatedPct: number; // 0..100
    isolatedCount: number;
  };
};

type CheckIn = {
  createdAt?: string;
  identityStability?: number;
  isolation?: "no" | "maybe" | "yes" | string;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function avg(nums: number[]) {
  if (!nums.length) return null;
  return Math.round((nums.reduce((s, x) => s + x, 0) / nums.length) * 10) / 10;
}

// naive slope: compare first half vs second half
function halfTrend(nums: number[]): Trend {
  if (nums.length < 4) return "insufficient-data";
  const mid = Math.floor(nums.length / 2);
  const a = avg(nums.slice(0, mid)) ?? 0;
  const b = avg(nums.slice(mid)) ?? 0;
  const delta = b - a;
  if (delta > 0.25) return "improving";
  if (delta < -0.25) return "declining";
  return "stable";
}

function connectionTrend(isolationYesSeries: number[]): Trend {
  // higher isolation is worse (so invert)
  if (isolationYesSeries.length < 4) return "insufficient-data";
  const mid = Math.floor(isolationYesSeries.length / 2);
  const a = avg(isolationYesSeries.slice(0, mid)) ?? 0;
  const b = avg(isolationYesSeries.slice(mid)) ?? 0;
  const delta = a - b; // improvement when isolation decreases
  if (delta > 0.25) return "improving";
  if (delta < -0.25) return "declining";
  return "stable";
}

export function buildCollectiveIntel(params: {
  checkIns: CheckIn[];
  windowDays: number;
}): CollectiveIntel {
  const { checkIns, windowDays } = params;

  const slice = checkIns.slice(0, windowDays);

  const stabs = slice
    .map((c) => (typeof c.identityStability === "number" ? c.identityStability : null))
    .filter((x): x is number => x !== null)
    .map((x) => clamp(x, 0, 10));

  const isoYes = slice.filter((c) => String(c.isolation).toLowerCase() === "yes").length;
  const isolatedPct = slice.length ? Math.round((isoYes / slice.length) * 100) : 0;

  // make a simple series where 1 = yes, 0 = not yes
  const isoSeries = slice.map((c) => (String(c.isolation).toLowerCase() === "yes" ? 1 : 0));

  return {
    windowDays,
    totals: { checkIns: slice.length },
    averages: { identityStability: avg(stabs) },
    trends: {
      stability: halfTrend(stabs),
      connection: connectionTrend(isoSeries),
    },
    connection: {
      isolatedPct,
      isolatedCount: isoYes,
    },
  };
}