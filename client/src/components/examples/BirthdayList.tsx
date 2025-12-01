import BirthdayList from "../BirthdayList";

export default function BirthdayListExample() {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const inThreeDays = new Date(today);
  inThreeDays.setDate(today.getDate() + 3);
  const inThreeDaysStr = `${inThreeDays.getFullYear()}-${String(inThreeDays.getMonth() + 1).padStart(2, "0")}-${String(inThreeDays.getDate()).padStart(2, "0")}`;

  const inTenDays = new Date(today);
  inTenDays.setDate(today.getDate() + 10);
  const inTenDaysStr = `${inTenDays.getFullYear()}-${String(inTenDays.getMonth() + 1).padStart(2, "0")}-${String(inTenDays.getDate()).padStart(2, "0")}`;

  // todo: remove mock functionality
  const mockBirthdays = [
    { id: 1, name: "María García", birthDate: todayStr },
    { id: 2, name: "Juan Pérez", birthDate: inThreeDaysStr },
    { id: 3, name: "Ana Martínez", birthDate: inTenDaysStr },
    { id: 4, name: "Carlos López", birthDate: "1990-03-15" },
    { id: 5, name: "Laura Sánchez", birthDate: "1988-07-22" },
  ];

  return (
    <div className="p-4">
      <BirthdayList
        birthdays={mockBirthdays}
        onDelete={(id) => console.log("Delete:", id)}
        onAddClick={() => console.log("Add clicked")}
      />
    </div>
  );
}
