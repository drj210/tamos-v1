"use client";

import { useEffect, useState } from "react";
import { getJSON } from "@/lib/kos/client";

export function useKosCheckIns(userId: string) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getJSON<any[]>(`/api/kos/checkins?userId=${encodeURIComponent(userId)}`)
      .then((data) => {
        if (!alive) return;
        setRows(data);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [userId]);

  return { rows, setRows, loading };
}

export function useKosInbox(leaderId: string) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getJSON<any[]>(
      `/api/kos/shepherd/inbox?leaderId=${encodeURIComponent(leaderId)}`
    )
      .then((data) => {
        if (!alive) return;
        setRows(data);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [leaderId]);

  return { rows, setRows, loading };
}