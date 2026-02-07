// /app/lib/store/leaderStore.ts

import type { ShepherdAlert } from "@/lib/types/types";

const KEY = "tamos:leaderAlerts";

// ============================================================================
// PUSH ALERT
// ============================================================================

export function pushLeaderAlert(alert: ShepherdAlert) {
  if (typeof window === "undefined") return;

  try {
    const raw = localStorage.getItem(KEY);
    const items: ShepherdAlert[] = raw ? JSON.parse(raw) : [];

    items.unshift(alert);

    localStorage.setItem(KEY, JSON.stringify(items.slice(0, 200)));
  } catch {
    // silent fail for storage safety
  }
}

// ============================================================================
// LOAD ALERTS
// ============================================================================

export function loadLeaderAlerts(): ShepherdAlert[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}