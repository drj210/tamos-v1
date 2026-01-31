export type ShepherdDashboard = {
  leaderId: string;
  metrics: {
    formationScore: number;
    sessionsThisWeek: number;
    streakDays: number;
  };
  alerts: any[];
  followUps: any[];
};
