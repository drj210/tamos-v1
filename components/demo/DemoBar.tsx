"use client";

import * as React from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function pill(text: string) {
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border bg-gray-50 text-gray-700 border-gray-200">
      {text}
    </span>
  );
}

export default function DemoBar() {
  const { data: me, mutate } = useSWR("/api/me", fetcher);

  const [busy, setBusy] = React.useState(false);
  const user = me?.user;

  async function resetDemo() {
    try {
      setBusy(true);
      await fetch("/api/demo/reset", { method: "POST" });
      await mutate();
      window.location.href = "/demo";
    } finally {
      setBusy(false);
    }
  }

  const role = user?.roleType ? `ROLE: ${user.roleType}` : "ROLE: DEMO";

  return (
    <div className="w-full border-b bg-white">
      <div className="mx-auto max-w-6xl px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="font-semibold">TaMOS</div>
          <div className="text-xs text-gray-500">
            Demo Mode · Sample data · Read-only
          </div>
          {pill(role)}
          {user?.displayName ? pill(user.displayName) : null}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <a className="text-gray-700 hover:underline" href="/demo">
            Demo Home
          </a>
          <a className="text-gray-700 hover:underline" href="/shepherd">
            Shepherd
          </a>
          <a className="text-gray-700 hover:underline" href="/leader">
            Leader
          </a>

          <button
            onClick={resetDemo}
            disabled={busy}
            className="ml-2 rounded-lg border bg-gray-900 text-white px-3 py-2 text-sm disabled:opacity-60"
          >
            {busy ? "Resetting…" : "Reset Demo Data"}
          </button>
        </div>
      </div>
    </div>
  );
}
