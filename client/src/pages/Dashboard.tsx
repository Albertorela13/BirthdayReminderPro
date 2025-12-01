import { useState, useCallback } from "react";
import Header from "@/components/Header";
import BirthdayList from "@/components/BirthdayList";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import Toast, { ToastType } from "@/components/Toast";

interface Birthday {
  id: number;
  name: string;
  birthDate: string;
}

interface DashboardProps {
  userEmail: string;
  onLogout: () => void;
  birthdays: Birthday[];
  onDeleteBirthday: (id: number) => Promise<void>;
}

export default function Dashboard({
  userEmail,
  onLogout,
  birthdays,
  onDeleteBirthday,
}: DashboardProps) {
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    birthday: Birthday | null;
  }>({ open: false, birthday: null });
  const [isDeleting, setIsDeleting] = useState(false);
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

  const handleDeleteClick = (id: number) => {
    const birthday = birthdays.find((b) => b.id === id);
    if (birthday) {
      setDeleteDialog({ open: true, birthday });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.birthday) return;

    setIsDeleting(true);
    try {
      await onDeleteBirthday(deleteDialog.birthday.id);
      showToast(
        `Cumpleaños de ${deleteDialog.birthday.name} eliminado`,
        "success"
      );
    } catch {
      showToast("Error al eliminar el cumpleaños", "error");
    } finally {
      setIsDeleting(false);
      setDeleteDialog({ open: false, birthday: null });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={onLogout} />

      <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
        <BirthdayList
          birthdays={birthdays}
          onDelete={handleDeleteClick}
        />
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
