import EmailSettings from "../EmailSettings";

export default function EmailSettingsExample() {
  return (
    <div className="max-w-md p-4">
      <EmailSettings
        initialEmail="usuario@ejemplo.com"
        onSave={(settings) => console.log("Save settings:", settings)}
      />
    </div>
  );
}
