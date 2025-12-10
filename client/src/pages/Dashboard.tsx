import { useState, useCallback } from "react";
import Header from "@/components/Header";
import BirthdayList from "@/components/BirthdayList";
import EditBirthdayDialog from "@/components/EditBirthdayDialog";
import Toast, { ToastType } from "@/components/Toast";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useBirthdays, Birthday } from "@/hooks/useBirthdays";
import { Loader2 } from "lucide-react";
import type { BirthdayTag } from "@shared/schema";

interface DashboardProps {
  userEmail: string;
  isAdmin?: boolean;
}

export default function Dashboard({ userEmail, isAdmin }: DashboardProps) {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const { birthdays, isLoading, updateBirthday, deleteBirthday } = useBirthdays();
  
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

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleCardClick = (id: string) => {
    const birthday = birthdays.find((b) => b.id === id);
    if (birthday) {
      setEditDialog({ open: true, birthday });
    }
  };

  const handleSave = async (id: string, name: string, birthDate: string, tag: BirthdayTag) => {
    try {
      await updateBirthday({ id, name, birthDate, tag });
      showToast(t.editDialog.updateSuccess, "success");
      setEditDialog({ open: false, birthday: null });
    } catch {
      showToast("Error", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBirthday(id);
      showToast(t.editDialog.deleteSuccess, "success");
      setEditDialog({ open: false, birthday: null });
    } catch {
      showToast("Error", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header userEmail={userEmail} onLogout={handleLogout} isAdmin={isAdmin} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const birthdaysForList = birthdays.map(b => ({
    ...b,
    id: b.id,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={handleLogout} isAdmin={isAdmin} />

      <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
        <BirthdayList
          birthdays={birthdaysForList}
          onCardClick={handleCardClick}
        />
      </main>

      <EditBirthdayDialog
        birthday={editDialog.birthday ? {
          id: editDialog.birthday.id,
          name: editDialog.birthday.name,
          birthDate: editDialog.birthday.birthDate,
          tag: editDialog.birthday.tag,
        } : null}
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
