export type TeachingRecommendation = {
  id: string;
  createdAt: string;
  theme: "identity" | "connection" | "renewal" | "endurance" | "repentance";
  title: string;
  aim: string;
  outline: string[];
  scriptures: string[];
};

export function recommendTeaching(params: {
  communityLevel: "green" | "yellow" | "amber" | "red";
  stabilityTrend?: string;
  connectionTrend?: string;
}): TeachingRecommendation {
  const { communityLevel, stabilityTrend, connectionTrend } = params;

  if (communityLevel === "red" || communityLevel === "amber") {
    return {
      id: `teach-${Date.now()}`,
      createdAt: new Date().toISOString(),
      theme: "renewal",
      title: "Return to the Shepherd: Renewal Under Strain",
      aim: "Stabilize hearts, reduce isolation, and restore hope under pressure.",
      outline: [
        "Name the strain without shame",
        "God is near the brokenhearted",
        "Practices: sleep, prayer, Scripture, confession, community",
        "Shepherd response: burdens shared and follow-ups scheduled",
      ],
      scriptures: ["Psalm 34:18", "Isaiah 41:10", "Galatians 6:2", "Matthew 11:28-30"],
    };
  }

  if (connectionTrend === "declining") {
    return {
      id: `teach-${Date.now()}`,
      createdAt: new Date().toISOString(),
      theme: "connection",
      title: "Abide Together: Connection as Protection",
      aim: "Close the isolation gap and rebuild rhythms of gathering.",
      outline: [
        "Isolation is not neutrality; it’s drift",
        "One another commands as spiritual infrastructure",
        "Practical steps: two touchpoints, one gathering, one prayer partner",
        "Leaders: reduce friction, increase invitation clarity",
      ],
      scriptures: ["Hebrews 10:24-25", "Ecclesiastes 4:9-12", "John 15:5"],
    };
  }

  if (stabilityTrend === "declining") {
    return {
      id: `teach-${Date.now()}`,
      createdAt: new Date().toISOString(),
      theme: "identity",
      title: "Anchored Identity: You Are Who Christ Raised",
      aim: "Re-anchor identity stability through gospel remembrance and mind renewal.",
      outline: [
        "Identity drift and fruit blindness",
        "The renewing of the mind",
        "Practices: Scripture arc + daily confession + obedience micro-steps",
        "Community: testimony and accountability as reinforcement",
      ],
      scriptures: ["Romans 12:2", "Colossians 3:1-3", "John 11", "John 15:5"],
    };
  }

  return {
    id: `teach-${Date.now()}`,
    createdAt: new Date().toISOString(),
    theme: "endurance",
    title: "Faithful Pace: Steady Formation Over Time",
    aim: "Maintain consistency and deepen habits without burnout.",
    outline: [
      "Formation is slow and faithful",
      "Small habits compound",
      "Encouragement + accountability",
      "Celebrate progress and keep the rhythm",
    ],
    scriptures: ["Galatians 6:9", "Philippians 1:6", "John 15:5"],
  };
}