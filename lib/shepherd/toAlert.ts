import type {
  ShepherdAlert,
  ScriptureAnchor,
  AlertLevel,
} from "@/lib/types/types";

type ShepherdSignalInput = {
  level?: AlertLevel;
  reasons?: string[];
  scripture?: ScriptureAnchor[];
  message?: string;
  trend?: string;
};

export function shepherdSignalToAlert(args: {
  signal: ShepherdSignalInput;
  profile: {
    id: string;
    displayName: string;
    role?: string;
    context?: string;
  };
  latestCheckIn?: {
    id?: string;
    createdAt?: string;
  };
}): ShepherdAlert {
  const { signal, profile, latestCheckIn } = args;

  const scripture: ScriptureAnchor[] = Array.isArray(signal.scripture)
    ? signal.scripture
    : [{ ref: "Philippians 1:6", theme: "Perseverance" }];

  const reasons: string[] = Array.isArray(signal.reasons)
    ? signal.reasons
    : [signal.message ?? "Formation progressing normally"];

  return {
    id: `alert-${Date.now()}`,
    createdAt: new Date().toISOString(),
    level: signal.level ?? "green",
    reasons,
    scripture,
    subjectProfileId: profile.id,
    subjectName: profile.displayName,
    subjectRole: profile.role,
    subjectContext: profile.context,
    latestCheckInId: latestCheckIn?.id,
    latestCheckInAt: latestCheckIn?.createdAt,
    trajectoryTrend: signal.trend,
  };
}
