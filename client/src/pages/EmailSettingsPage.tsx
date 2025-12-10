import { useState, useCallback } from "react";
import Header from "@/components/Header";
import EmailSettings, { EmailSettingsData } from "@/components/EmailSettings";
import Toast, { ToastType } from "@/components/Toast";
import { useAuth } from "@/hooks/useAuth";
import { useSettings } from "@/hooks/useSettings";
import { Loader2 } from "lucide-react";

interface EmailSettingsPageProps {
  userEmail: string;
  isAdmin?: boolean;
}

export default function EmailSettingsPage({ userEmail, isAdmin }: EmailSettingsPageProps) {
  const { logout } = useAuth();
  const { settings, isLoading: settingsLoading, updateSettings, isUpdating } = useSettings();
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

  const handleSave = async (data: EmailSettingsData) => {
    try {
      await updateSettings({
        notificationEmail: data.email,
        reminderDays: data.timing === "same-day" ? "0" : "1",
        reminderTime: data.hour,
      });
      showToast("Configuración de email guardada correctamente", "success");
    } catch {
      showToast("Error al guardar la configuración", "error");
    }
  };

  if (settingsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header userEmail={userEmail} onLogout={handleLogout} isAdmin={isAdmin} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const timing: "same-day" | "day-before" = settings?.reminderDays === "0" ? "same-day" : "day-before";

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={handleLogout} />

      <main className="mx-auto max-w-xl px-4 py-8 md:px-8">
        <EmailSettings
          initialEmail={settings?.notificationEmail || userEmail}
          initialEnabled={true}
          initialTiming={timing}
          initialHour={settings?.reminderTime || "09:00"}
          onSave={handleSave}
          isLoading={isUpdating}
        />
      </main>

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
