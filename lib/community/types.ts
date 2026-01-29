export type RiskLevel = "green" | "yellow" | "amber" | "red";

export type CommunitySignal = {
  id: string;
  createdAt: string;
  windowDays: 7 | 14 | 30;
  level: RiskLevel;
  title: string;
  summary: string;
  reasons: string[];
  metrics: Record<string, number | string>;
  scriptureAnchors: { ref: string; theme: string }[];
};