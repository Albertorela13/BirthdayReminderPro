import { useState, useCallback } from "react";
import Header from "@/components/Header";
import AddBirthdayForm from "@/components/AddBirthdayForm";
import ExcelImport from "@/components/ExcelImport";
import BirthdayList from "@/components/BirthdayList";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import EmailSettings, { EmailSettingsData } from "@/components/EmailSettings";
import Toast, { ToastType } from "@/components/Toast";

interface Birthday {
  id: number;
  name: string;
  birthDate: string;
}

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
}

// todo: remove mock functionality
const initialBirthdays: Birthday[] = (() => {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const inThreeDays = new Date(today);
  inThreeDays.setDate(today.getDate() + 3);
  const inThreeDaysStr = `${inThreeDays.getFullYear()}-${String(inThreeDays.getMonth() + 1).padStart(2, "0")}-${String(inThreeDays.getDate()).padStart(2, "0")}`;

  const inTenDays = new Date(today);
  inTenDays.setDate(today.getDate() + 10);
  const inTenDaysStr = `${inTenDays.getFullYear()}-${String(inTenDays.getMonth() + 1).padStart(2, "0")}-${String(inTenDays.getDate()).padStart(2, "0")}`;

  return [
    { id: 1, name: "María García", birthDate: todayStr },
    { id: 2, name: "Juan Pérez", birthDate: inThreeDaysStr },
    { id: 3, name: "Ana Martínez", birthDate: inTenDaysStr },
    { id: 4, name: "Carlos López", birthDate: "1990-03-15" },
    { id: 5, name: "Laura Sánchez", birthDate: "1988-07-22" },
  ];
})();

export default function Dashboard({ userEmail, onLogout }: DashboardProps) {
  const [birthdays, setBirthdays] = useState<Birthday[]>(initialBirthdays);
  const [isAddingBirthday, setIsAddingBirthday] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    birthday: Birthday | null;
  }>({ open: false, birthday: null });
  const [isDeleting, setIsDeleting] = useState(false);
  const [toasts, setToasts] = useState<
    { id: number; message: string; type: ToastType }[]
  >([]);
  const [isSavingEmailSettings, setIsSavingEmailSettings] = useState(false);

  const showToast = useCallback((message: string, type: ToastType) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleAddBirthday = async (name: string, birthDate: string) => {
    setIsAddingBirthday(true);
    // todo: replace with API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newBirthday: Birthday = {
      id: Date.now(),
      name,
      birthDate,
    };
    setBirthdays((prev) => [...prev, newBirthday]);
    setIsAddingBirthday(false);
    showToast(`Cumpleaños de ${name} añadido correctamente`, "success");
  };

  const handleDeleteClick = (id: number) => {
    const birthday = birthdays.find((b) => b.id === id);
    if (birthday) {
      setDeleteDialog({ open: true, birthday });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.birthday) return;

    setIsDeleting(true);
    // todo: replace with API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    setBirthdays((prev) =>
      prev.filter((b) => b.id !== deleteDialog.birthday!.id)
    );
    showToast(
      `Cumpleaños de ${deleteDialog.birthday.name} eliminado`,
      "success"
    );
    setIsDeleting(false);
    setDeleteDialog({ open: false, birthday: null });
  };

  const handleImportExcel = async (file: File) => {
    setIsImporting(true);
    console.log("Importing file:", file.name);
    // todo: replace with actual Excel parsing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const mockImportedBirthdays: Birthday[] = [
      { id: Date.now(), name: "Pedro Ruiz", birthDate: "1992-04-18" },
      { id: Date.now() + 1, name: "Elena Torres", birthDate: "1985-11-30" },
    ];

    setBirthdays((prev) => [...prev, ...mockImportedBirthdays]);
    setIsImporting(false);
    showToast(
      `${mockImportedBirthdays.length} cumpleaños importados correctamente`,
      "success"
    );
  };

  const handleSaveEmailSettings = async (settings: EmailSettingsData) => {
    setIsSavingEmailSettings(true);
    console.log("Saving email settings:", settings);
    // todo: replace with API call
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSavingEmailSettings(false);
    showToast("Configuración de email guardada correctamente", "success");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-6">
            <AddBirthdayForm
              onSubmit={handleAddBirthday}
              isLoading={isAddingBirthday}
            />
            <ExcelImport onImport={handleImportExcel} isLoading={isImporting} />
            <EmailSettings
              initialEmail={userEmail}
              onSave={handleSaveEmailSettings}
              isLoading={isSavingEmailSettings}
            />
          </aside>

          <section>
            <BirthdayList
              birthdays={birthdays}
              onDelete={handleDeleteClick}
              onAddClick={() => {
                const nameInput = document.querySelector<HTMLInputElement>(
                  '[data-testid="input-name"]'
                );
                nameInput?.focus();
              }}
            />
          </section>
        </div>
      </main>

      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) =>
          setDeleteDialog((prev) => ({ ...prev, open }))
        }
        onConfirm={handleConfirmDelete}
        name={deleteDialog.birthday?.name || ""}
        isLoading={isDeleting}
      />

      {toasts.map((toast, index) => (
        <div
          key={toast.id}
          style={{ top: `${1 + index * 4.5}rem` }}
          className="fixed right-4 z-50"
        >
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        </div>
      ))}
    </div>
  );
}
