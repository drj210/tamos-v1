import { ShepherdSignal } from "./engine";

export type AlertStatus =
  | "new"
  | "acknowledged"
  | "in_progress"
  | "resolved"
  | "dismissed";

export type ShepherdInboxItem = {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: AlertStatus;
  alert: ShepherdSignal;
  followUpAt?: string;
};

const STORAGE_KEY = "shepherd-inbox";

export function loadInbox(): ShepherdInboxItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveInbox(items: ShepherdInboxItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function pushInboxAlert(
  inbox: ShepherdInboxItem[],
  alert: ShepherdSignal
): ShepherdInboxItem[] {
  const now = new Date().toISOString();

  const newItem: ShepherdInboxItem = {
    id: `inbox-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    status: "new",
    alert,
  };

  return [newItem, ...inbox];
}