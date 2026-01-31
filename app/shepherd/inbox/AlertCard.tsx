const colors: Record<string, string> = {
  GREEN: "bg-green-100",
  YELLOW: "bg-yellow-100",
  AMBER: "bg-orange-100",
  RED: "bg-red-100"
};

export default function AlertCard({ alert, onClick }: any) {
  return (
    <div
      onClick={onClick}
      className={`p-4 cursor-pointer border-b ${colors[alert.level]}`}
    >
      <div className="font-semibold">{alert.subjectName}</div>
      <div className="text-sm text-gray-600">
        Formation: {alert.reasons.band}
      </div>
      <div className="text-xs">
        Alert Level: {alert.level}
      </div>
    </div>
  );
}
