"use client";

type FollowUpCardProps = {
  alert: {
    id: string;
    subjectName: string;
    followUpAt?: string | null;
  };
};

export default function FollowUpCard({ alert }: FollowUpCardProps) {
  const when = alert.followUpAt ? new Date(alert.followUpAt) : null;

  return (
    <div className="rounded-2xl bg-white border shadow-sm p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold">Follow-up needed</div>
          <div className="text-sm text-gray-700 mt-1">{alert.subjectName}</div>
        </div>

        <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border bg-gray-50 text-gray-700 border-gray-200">
          FOLLOW-UP
        </span>
      </div>

      {when && (
        <div className="text-xs text-gray-500 mt-2">
          Scheduled: {when.toLocaleDateString()}
        </div>
      )}
    </div>
  );
}
