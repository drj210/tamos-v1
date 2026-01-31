import type { AlertLevel } from "@prisma/client";

type ScriptureResponse = {
  anchors: string[];
  focus: string;
};

type ShepherdActions = {
  nextSteps: string[];
  tone: "gentle" | "steady" | "urgent";
};

export function getScriptureResponse(level: AlertLevel): ScriptureResponse {
  switch (level) {
    case "RED":
      return {
        anchors: ["Psalm 34:18", "Matthew 11:28", "Isaiah 41:10"],
        focus: "Presence, safety, and immediate care. Draw near to the Lord.",
      };

    case "AMBER":
      return {
        anchors: ["John 15:5", "Psalm 23:1", "Galatians 6:2"],
        focus: "Return to abiding rhythms and shared burden-bearing.",
      };

    case "YELLOW":
      return {
        anchors: ["Philippians 4:6-7", "Proverbs 4:23", "Hebrews 10:24-25"],
        focus: "Guard the heart, restore consistency, and re-engage community.",
      };

    default:
      return {
        anchors: ["Psalm 1:1-3", "Colossians 3:15"],
        focus: "Stay rooted and continue in faithful rhythms.",
      };
  }
}

export function getShepherdActions(level: AlertLevel): ShepherdActions {
  switch (level) {
    case "RED":
      return {
        tone: "urgent",
        nextSteps: [
          "Make contact today (call/text).",
          "Pray with them briefly and clearly.",
          "Ask one direct question: “Are you safe right now?”",
          "Escalate to care team if needed.",
          "Schedule a follow-up within 4 hours.",
        ],
      };

    case "AMBER":
      return {
        tone: "steady",
        nextSteps: [
          "Send encouragement and a simple next step.",
          "Invite them to one conversation this week.",
          "Assign one small habit (10 minutes).",
          "Schedule a follow-up within 24 hours.",
        ],
      };

    case "YELLOW":
      return {
        tone: "gentle",
        nextSteps: [
          "Send a short encouragement.",
          "Ask what obstacle is disrupting rhythm.",
          "Assign a low-friction step for 3 days.",
          "Schedule a follow-up within 72 hours.",
        ],
      };

    default:
      return {
        tone: "gentle",
        nextSteps: [
          "Affirm what is going well.",
          "Encourage steady rhythm (no pressure).",
        ],
      };
  }
}
