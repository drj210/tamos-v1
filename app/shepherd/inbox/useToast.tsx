import { useState } from "react";

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);

  function show(msg: string) {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2500);
  }

  const Toast = message ? (
    <div className="fixed bottom-6 right-6 bg-black text-white px-4 py-2 rounded shadow">
      {message}
    </div>
  ) : null;

  return { show, Toast };
}
