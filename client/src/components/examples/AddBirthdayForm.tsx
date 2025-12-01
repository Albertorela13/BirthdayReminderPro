import AddBirthdayForm from "../AddBirthdayForm";

export default function AddBirthdayFormExample() {
  return (
    <div className="max-w-sm p-4">
      <AddBirthdayForm
        onSubmit={(name, birthDate) =>
          console.log("Add birthday:", { name, birthDate })
        }
      />
    </div>
  );
}
