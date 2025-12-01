import { useState, useCallback } from "react";
import Header from "@/components/Header";
import EmailSettings, { EmailSettingsData } from "@/components/EmailSettings";
import Toast, { ToastType } from "@/components/Toast";

interface EmailSettingsPageProps {
  userEmail: string;
  onLogout: () => void;
  onSaveSettings: (settings: EmailSettingsData) => Promise<void>;
  currentSettings?: EmailSettingsData;
}

export default function EmailSettingsPage({
  userEmail,
  onLogout,
  onSaveSettings,
  currentSettings,
}: EmailSettingsPageProps) {
  const [isLoading, setIsLoading] = useState(false);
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

  const handleSave = async (settings: EmailSettingsData) => {
    setIsLoading(true);
    try {
      await onSaveSettings(settings);
      showToast("Configuración de email guardada correctamente", "success");
    } catch {
      showToast("Error al guardar la configuración", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={onLogout} />

      <main className="mx-auto max-w-xl px-4 py-8 md:px-8">
        <EmailSettings
          initialEmail={currentSettings?.email || userEmail}
          initialEnabled={currentSettings?.enabled}
          initialTiming={currentSettings?.timing}
          initialHour={currentSettings?.hour}
          onSave={handleSave}
          isLoading={isLoading}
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
