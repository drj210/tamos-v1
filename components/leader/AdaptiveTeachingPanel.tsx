// components/leader/AdaptiveTeachingPanel.tsx

"use client";

import React from "react";
import type { TeachingRecommendation } from "@/lib/community/teaching";

export default function AdaptiveTeachingPanel(props: { teaching: TeachingRecommendation }) {
  const { teaching } = props;

  return (
    <div className="bg-white rounded-lg shadow border p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">Adaptive Teaching Recommendation</h3>
          <div className="mt-1 text-lg font-semibold">{teaching.title}</div>
          <div className="mt-2 text-sm text-gray-700">{teaching.description}</div>
        </div>

        <span className="text-xs uppercase font-semibold rounded-full border px-2 py-1 bg-gray-50">
          {teaching.focus}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded border bg-gray-50 p-4">
          <div className="font-semibold text-sm mb-2">Scripture Anchors</div>
          <ul className="text-sm list-disc list-inside space-y-1">
            {teaching.scriptures.map((s) => (
              <li key={s.ref}>
                {s.ref} — {s.theme}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded border bg-gray-50 p-4">
          <div className="font-semibold text-sm mb-2">Recommended Actions</div>
          <ul className="text-sm list-disc list-inside space-y-1">
            {teaching.actions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}