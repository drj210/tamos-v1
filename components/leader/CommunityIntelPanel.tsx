// components/leader/CommunityIntelPanel.tsx

"use client";

import React from "react";
import type { CommunitySignals } from "@/lib/types/types";

export default function CommunityIntelPanel(props: {
  community: CommunitySignals;
}) {
  const { community } = props;

  const box =
    community.level === "red"
      ? "bg-red-50 border-red-300"
      : community.level === "amber"
      ? "bg-orange-50 border-orange-300"
      : "bg-green-50 border-green-300";

  const summary =
    community.level === "red"
      ? "High pastoral risk detected. Immediate shepherd intervention recommended."
      : community.level === "amber"
      ? "Moderate concern signals present. Monitor and engage community leaders."
      : "Community formation health is stable.";

  return (
    <div className={`rounded-lg p-6 shadow border-2 ${box}`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Community Formation Signal</h3>
        <span className="uppercase text-xs font-semibold">
          {community.level}
        </span>
      </div>

      <div className="mt-2 text-sm">{summary}</div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Members</div>
          <div className="font-semibold">{community.memberCount}</div>
        </div>

        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Avg Stability (7d)</div>
          <div className="font-semibold">
            {community.avgStability7}
          </div>
        </div>

        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Crisis %</div>
          <div className="font-semibold">
            {community.crisisRate7}%
          </div>
        </div>

        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Distress %</div>
          <div className="font-semibold">
            {community.distressedRate7}%
          </div>
        </div>
      </div>
    </div>
  );
}
