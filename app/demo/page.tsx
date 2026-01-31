"use client";

import * as React from "react";

export default function DemoPage() {
  const setRole = (role: "PASTOR" | "LEADER") => {
    document.cookie = `tamos_role=${role}; path=/; SameSite=Lax`;

    if (role === "PASTOR") {
      document.cookie = `tamos_user_id=demo-shepherd-id; path=/; SameSite=Lax`;
      window.location.href = "/shepherd";
      return;
    }

    document.cookie = `tamos_user_id=demo-leader-id; path=/; SameSite=Lax`;
    window.location.href = "/leader";
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">TaMOS Demo</h1>
        <p className="text-gray-600 max-w-2xl">
          TaMOS separates formation metrics (Leader view) from care prompts
          (Shepherd view). Alerts are designed to be gentle signals for presence,
          prayer, and the next faithful step.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <button
          onClick={() => setRole("PASTOR")}
          className="rounded-2xl bg-white border shadow-sm p-6 text-left hover:shadow transition"
        >
          <div className="text-sm text-gray-500">Role</div>
          <div className="text-xl font-semibold mt-1">Shepherd</div>
          <div className="text-gray-600 mt-2">
            Inbox of people needing care, follow-ups, and pastoral next steps.
          </div>
          <div className="mt-4 inline-flex items-center rounded-full bg-gray-900 text-white px-4 py-2 text-sm">
            Open Shepherd Inbox →
          </div>
        </button>

        <button
          onClick={() => setRole("LEADER")}
          className="rounded-2xl bg-white border shadow-sm p-6 text-left hover:shadow transition"
        >
          <div className="text-sm text-gray-500">Role</div>
          <div className="text-xl font-semibold mt-1">Leader</div>
          <div className="text-gray-600 mt-2">
            Formation overview: rhythm, score, and simple next steps.
          </div>
          <div className="mt-4 inline-flex items-center rounded-full bg-gray-900 text-white px-4 py-2 text-sm">
            Open Leader Dashboard →
          </div>
        </button>
      </div>

      <div className="rounded-2xl bg-white border p-6">
        <div className="font-semibold">What you’re about to see</div>
        <ul className="mt-2 text-gray-700 list-disc pl-5 space-y-1">
          <li>
            Shepherd view surfaces discernment signals (not performance grades).
          </li>
          <li>
            Leader view shows formation trends without shame-based pressure.
          </li>
          <li>
            Demo data is seeded in Prisma and resets safely.
          </li>
        </ul>
      </div>
    </div>
  );
}
