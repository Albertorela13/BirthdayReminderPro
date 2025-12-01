import { useState } from "react";
import { Button } from "@/components/ui/button";
import Toast, { ToastType } from "../Toast";

export default function ToastExample() {
  const [toasts, setToasts] = useState<{ id: number; message: string; type: ToastType }[]>([
    { id: 1, message: "Cumpleaños añadido correctamente", type: "success" },
  ]);

  const addToast = (type: ToastType) => {
    const messages = {
      success: "Operación exitosa",
      error: "Ha ocurrido un error",
      info: "Información importante",
    };
    setToasts((prev) => [
      ...prev,
      { id: Date.now(), message: messages[type], type },
    ]);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="p-4">
      <div className="flex gap-2">
        <Button onClick={() => addToast("success")}>Success</Button>
        <Button onClick={() => addToast("error")} variant="destructive">
          Error
        </Button>
        <Button onClick={() => addToast("info")} variant="outline">
          Info
        </Button>
      </div>
      {toasts.map((toast, index) => (
        <div key={toast.id} style={{ top: `${1 + index * 4}rem` }} className="fixed right-4 z-50">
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
