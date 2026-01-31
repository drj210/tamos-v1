import AlertCard from "./AlertCard";

export default function AlertList({ alerts, onSelect }: any) {
  return (
    <div className="w-1/3 border-r overflow-y-auto">
      {alerts.map((alert: any) => (
        <AlertCard
          key={alert.id}
          alert={alert}
          onClick={() => onSelect(alert)}
        />
      ))}
    </div>
  );
}
