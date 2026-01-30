// /lib/community/inbox.ts
// Inbox: dedupe + escalation + insert

import type { AlertLevel, ShepherdAlert, ShepherdInboxItem } from "@/lib/types/types";

function normalizeReasons(reasons: string[]) {
  return reasons.map((r) => r.trim().toLowerCase()).sort();
}

function fingerprint(alert: ShepherdAlert) {
  const day = alert.createdAt.split("T")[0];
  return `${alert.subjectProfileId}|${day}|${normalizeReasons(alert.reasons).join("|")}`;
}

export function upsertInboxFromAlert(inbox: ShepherdInboxItem[], alert: ShepherdAlert): ShepherdInboxItem[] {
  const fp = fingerprint(alert);
  const existingIndex = inbox.findIndex((i) => fingerprint(i.alert) === fp);

  if (existingIndex >= 0) {
    const existing = inbox[existingIndex];
    const now = new Date().toISOString();

    const rank: Record<AlertLevel, number> = { green: 0, yellow: 1, amber: 2, red: 3 };
    const escalatedLevel = rank[alert.level] > rank[existing.alert.level] ? alert.level : existing.alert.level;

    const merged: ShepherdInboxItem = {
      ...existing,
      updatedAt: now,
      alert: { ...alert, level: escalatedLevel },
      status: ["resolved", "dismissed"].includes(existing.status) ? "new" : existing.status,
    };

    const copy = [...inbox];
    copy[existingIndex] = merged;
    return copy;
  }

  const now = new Date().toISOString();
  const newItem: ShepherdInboxItem = {
    id: `inbox-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    alert,
    status: "new",
  };

  return [newItem, ...inbox];
}