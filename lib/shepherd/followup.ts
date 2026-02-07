import { ShepherdInboxItem } from "./inbox";

export function bumpFollowUp(
  inbox: ShepherdInboxItem[],
  id: string,
  hours: number
) {
  const due = new Date();
  due.setHours(due.getHours() + hours);

  return inbox.map((item) =>
    item.id === id
      ? {
          ...item,
          followUpAt: due.toISOString(),
          updatedAt: new Date().toISOString(),
        }
      : item
  );
}

export function isOverdue(ts?: string) {
  if (!ts) return false;
  return new Date(ts).getTime() < Date.now();
}

export function formatDate(ts?: string) {
  if (!ts) return "";
  return new Date(ts).toLocaleDateString();
}

export function getDueFollowUps(
  inbox: ShepherdInboxItem[],
  hours = 24
) {
  const horizon = Date.now() + hours * 3600 * 1000;

  return inbox.filter(
    (i) => i.followUpAt && new Date(i.followUpAt).getTime() < horizon
  );
}