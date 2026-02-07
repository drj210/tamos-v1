// components/leader/ShepherdDashboard.tsx
"use client";

import React, { useMemo } from "react";

import type { CommunitySignals, CheckIn } from "@/lib/types/types";
import CommunityIntelPanel from "@/components/leader/CommunityIntelPanel";
import AdaptiveTeachingPanel from "@/components/leader/AdaptiveTeachingPanel";

import { calculateCommunitySignals } from "@/lib/community/signals";
import { buildCollectiveIntel } from "@/lib/community/collective";
import { recommendTeaching } from "@/lib/community/teaching";

// ============================================================================
// COMPONENT
// ============================================================================
export default function ShepherdDashboard(props?: {
  shepherdInbox?: any[];
  checkIns?: CheckIn[];
  leaderId?: string;
}) {
  const leaderId = props?.leaderId ?? "demo";

  const shepherdInbox = props?.shepherdInbox ?? [];
  const checkIns = props?.checkIns ?? [];

  // ------------------------------------------------------------
  // Group check-ins (cohort level – no per-user partition needed)
  // ------------------------------------------------------------
  const groupedCheckIns = useMemo(() => {
    return { cohort: checkIns ?? [] } as Record<string, CheckIn[]>;
  }, [checkIns]);

  // ------------------------------------------------------------
  // Community formation intelligence
  // ------------------------------------------------------------
  const community: CommunitySignals = useMemo(
    () => calculateCommunitySignals(groupedCheckIns),
    [groupedCheckIns]
  );

  // ------------------------------------------------------------
  // Collective intelligence (7-day window)
  // ------------------------------------------------------------
  const collective7 = useMemo(
    () => buildCollectiveIntel({ checkIns, windowDays: 7 }),
    [checkIns]
  );

  // ------------------------------------------------------------
  // Teaching recommendations
  // ------------------------------------------------------------
  const teaching = useMemo(
    () =>
      recommendTeaching({
        communityLevel: community.level,
        stabilityTrend: collective7.trends.stability,
        connectionTrend: collective7.trends.connection,
      }),
    [
      community.level,
      collective7.trends.connection,
      collective7.trends.stability,
    ]
  );

  return (
    <div className="space-y-6">
      <CommunityIntelPanel community={community} />
      <AdaptiveTeachingPanel teaching={teaching} />

      <div className="bg-white rounded-lg shadow border p-6">
        <h3 className="font-bold">Collective Intel (7 Days)</h3>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="rounded border bg-gray-50 p-4">
            <div className="text-gray-500">Check-ins</div>
            <div className="text-2xl font-semibold">
              {collective7.totals.checkIns}
            </div>
          </div>

          <div className="rounded border bg-gray-50 p-4">
            <div className="text-gray-500">Avg Identity Stability</div>
            <div className="text-2xl font-semibold">
              {collective7.averages.identityStability ?? "—"}
            </div>
          </div>

          <div className="rounded border bg-gray-50 p-4">
            <div className="text-gray-500">Isolation (Yes)</div>
            <div className="text-2xl font-semibold">
              {collective7.connection.isolatedPct}% (
              {collective7.connection.isolatedCount})
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded border bg-gray-50 p-4">
            <div className="text-gray-500">Stability Trend</div>
            <div className="text-lg font-semibold">
              {collective7.trends.stability}
            </div>
          </div>

          <div className="rounded border bg-gray-50 p-4">
            <div className="text-gray-500">Connection Trend</div>
            <div className="text-lg font-semibold">
              {collective7.trends.connection}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
