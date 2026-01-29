// components/leader/CommunityIntelPanel.tsx

"use client";

import React from "react";
import type { CommunitySignals } from "@/lib/community/signals";

export default function CommunityIntelPanel(props: { community: CommunitySignals }) {
  const { community } = props;

  const box =
    community.level === "red"
      ? "bg-red-50 border-red-300"
      : community.level === "amber"
      ? "bg-orange-50 border-orange-300"
      : community.level === "yellow"
      ? "bg-yellow-50 border-yellow-300"
      : "bg-green-50 border-green-300";

  return (
    <div className={`rounded-lg p-6 shadow border-2 ${box}`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Community Formation Signal</h3>
        <span className="uppercase text-xs font-semibold">{community.level}</span>
      </div>

      <div className="mt-2 text-sm">{community.summary}</div>

      <div className="mt-3 grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Active</div>
          <div className="font-semibold">{community.breakdown.active}</div>
        </div>
        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Red</div>
          <div className="font-semibold">{community.breakdown.red}</div>
        </div>
        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Amber</div>
          <div className="font-semibold">{community.breakdown.amber}</div>
        </div>
        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Yellow</div>
          <div className="font-semibold">{community.breakdown.yellow}</div>
        </div>
        <div className="rounded border bg-white px-2 py-2">
          <div className="text-gray-500">Green</div>
          <div className="font-semibold">{community.breakdown.green}</div>
        </div>
      </div>
    </div>
  );
}