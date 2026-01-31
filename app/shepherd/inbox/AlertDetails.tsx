import { useToast } from "./useToast";

export default function AlertDetails({ item }: any) {
  const { show, Toast } = useToast();

  async function logAction(action: "PRAY" | "REACH_OUT") {
    await fetch("/api/alerts/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alertId: item.id,
        action
      })
    });
  }

  async function handlePray() {
    await logAction("PRAY");
    show("Prayer logged. Continue interceding faithfully.");
  }

  async function handleReachOut() {
    await logAction("REACH_OUT");
    show("Reach-out logged. Follow up with grace.");
  }

  return (
    <div className="w-2/3 p-6 relative">
      {Toast}

      <h2 className="text-xl font-bold mb-4">
        {item.subjectName}
      </h2>

      <div className="mb-2">
        <strong>Formation State:</strong> {item.reasons.band}
      </div>

      <div className="mb-2">
        <strong>Distress:</strong> {item.reasons.distress}
      </div>

      <div className="mb-2">
        <strong>Isolation:</strong> {item.reasons.isolation}
      </div>

      {item.reasons.trajectory && (
        <div className="mb-2">
          <strong>Trajectory:</strong> {item.reasons.trajectory}
        </div>
      )}

      <div className="mt-6 flex gap-4">
        <button
          onClick={handlePray}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Pray
        </button>

        <button
          onClick={handleReachOut}
          className="px-4 py-2 bg-gray-700 text-white rounded"
        >
          Reach Out
        </button>
      </div>

      <div className="mt-6 text-sm text-gray-700 italic">
        This alert reflects care urgency, not spiritual worth.
      </div>
    </div>
  );
}
