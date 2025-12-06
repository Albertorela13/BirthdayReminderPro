import { useState, useCallback } from "react";
import Header from "@/components/Header";
import BirthdayList from "@/components/BirthdayList";
import EditBirthdayDialog from "@/components/EditBirthdayDialog";
import Toast, { ToastType } from "@/components/Toast";
import { BirthdayTag } from "@/components/BirthdayCard";
import { useLanguage } from "@/lib/i18n";

interface Birthday {
  id: number;
  name: string;
  birthDate: string;
  tag: BirthdayTag;
}

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
  birthdays: Birthday[];
  onUpdateBirthday: (id: number, name: string, birthDate: string, tag: BirthdayTag) => Promise<void>;
  onDeleteBirthday: (id: number) => Promise<void>;
}

export default function Dashboard({
  userEmail,
  onLogout,
  birthdays,
  onUpdateBirthday,
  onDeleteBirthday,
}: DashboardProps) {
  const { t } = useLanguage();
  const [editDialog, setEditDialog] = useState<{
    open: boolean;
    birthday: Birthday | null;
  }>({ open: false, birthday: null });
  const [toasts, setToasts] = useState<
    { id: number; message: string; type: ToastType }[]
  >([]);

  const showToast = useCallback((message: string, type: ToastType) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleCardClick = (id: number) => {
    const birthday = birthdays.find((b) => b.id === id);
    if (birthday) {
      setEditDialog({ open: true, birthday });
    }
  };

  const handleSave = async (id: number, name: string, birthDate: string, tag: BirthdayTag) => {
    try {
      await onUpdateBirthday(id, name, birthDate, tag);
      showToast(t.editDialog.updateSuccess, "success");
    } catch {
      showToast("Error", "error");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await onDeleteBirthday(id);
      showToast(t.editDialog.deleteSuccess, "success");
    } catch {
      showToast("Error", "error");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={onLogout} />

      <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
        <BirthdayList
          birthdays={birthdays}
          onCardClick={handleCardClick}
        />
      </main>

      <EditBirthdayDialog
        birthday={editDialog.birthday}
        open={editDialog.open}
        onOpenChange={(open) =>
          setEditDialog((prev) => ({ ...prev, open }))
        }
        onSave={handleSave}
        onDelete={handleDelete}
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
