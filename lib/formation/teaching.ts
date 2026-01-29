export function recommendTeaching(params: {
  communityLevel: string;
  stabilityTrend: string;
  connectionTrend: string;
}) {
  const { communityLevel, stabilityTrend, connectionTrend } = params;

  if (communityLevel === "red") {
    return {
      title: "Crisis Stabilization Week",
      focus: "Safety, connection, and daily anchoring",
      actions: ["Leader check-ins", "Small group activation", "Daily scripture anchors"],
    };
  }

  if (stabilityTrend === "falling" || connectionTrend === "worsening") {
    return {
      title: "Recovery & Reinforcement Track",
      focus: "Rebuild identity + restore rhythms",
      actions: ["Short daily practices", "Buddy system", "Weekly review"],
    };
  }

  return {
    title: "Growth & Formation Track",
    focus: "Skill-building + deeper obedience rhythms",
    actions: ["Longer practices", "Scripture meditation", "Service assignment"],
  };
}