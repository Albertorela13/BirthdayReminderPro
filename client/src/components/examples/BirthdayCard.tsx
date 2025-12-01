import BirthdayCard from "../BirthdayCard";

export default function BirthdayCardExample() {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  
  const inFiveDays = new Date(today);
  inFiveDays.setDate(today.getDate() + 5);
  const inFiveDaysStr = `${inFiveDays.getFullYear()}-${String(inFiveDays.getMonth() + 1).padStart(2, "0")}-${String(inFiveDays.getDate()).padStart(2, "0")}`;

  return (
    <div className="space-y-4 p-4">
      <BirthdayCard
        id={1}
        name="María García"
        birthDate={todayStr}
        onDelete={(id) => console.log("Delete", id)}
      />
      <BirthdayCard
        id={2}
        name="Juan Pérez"
        birthDate={inFiveDaysStr}
        onDelete={(id) => console.log("Delete", id)}
      />
      <BirthdayCard
        id={3}
        name="Ana Martínez"
        birthDate="1995-08-20"
        onDelete={(id) => console.log("Delete", id)}
      />
    </div>
  );
}
