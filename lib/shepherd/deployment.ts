import type { ShepherdInboxItem } from "@/lib/types/types";

export type ShepherdProfile = {
  id: string
  name: string
  role: "pastor" | "elder" | "leader"
  maxLoad: number
  activeLoad: number
}

export function selectNextShepherd(
  shepherds: ShepherdProfile[],
  urgency: "green" | "yellow" | "amber" | "red"
): ShepherdProfile | null {
  if (!shepherds.length) return null

  const weight = urgency === "red" ? 3 : urgency === "amber" ? 2 : 1

  const sorted = [...shepherds].sort(
    (a, b) => a.activeLoad - b.activeLoad
  )

  const selected = sorted.find(
    (s) => s.activeLoad + weight <= s.maxLoad
  )

  return selected || sorted[0]
}

export function assignShepherd(
  inbox: ShepherdInboxItem[],
  shepherds: ShepherdProfile[]
) {
  return inbox.map((item) => {
    if (item.assignedTo || item.status !== "new") return item

    const urgency = item.alert.level
    const shepherd = selectNextShepherd(shepherds, urgency)

    if (!shepherd) return item

    return {
      ...item,
      assignedTo: shepherd.name,
      status: "acknowledged",
      updatedAt: new Date().toISOString(),
    }
  })
}

export function escalateUnanswered(
  inbox: ShepherdInboxItem[],
  hours = 48
): ShepherdInboxItem[] {
  const threshold = Date.now() - hours * 3600000

  return inbox.map((item) => {
    if (item.status !== "new") return item

    const created = new Date(item.createdAt).getTime()
    if (created > threshold) return item

    return {
      ...item,
      alert: {
        ...item.alert,
        level: item.alert.level === "red" ? "red" : "amber",
      },
      updatedAt: new Date().toISOString(),
    }
  })
}