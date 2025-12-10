import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import AddBirthdayForm from "@/components/AddBirthdayForm";
import ExcelImport from "@/components/ExcelImport";
import Toast, { ToastType } from "@/components/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, FileSpreadsheet } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useBirthdays } from "@/hooks/useBirthdays";
import type { BirthdayTag } from "@shared/schema";

interface AddBirthdayPageProps {
  userEmail: string;
  isAdmin?: boolean;
}

export default function AddBirthdayPage({ userEmail, isAdmin }: AddBirthdayPageProps) {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const { createBirthday, importBirthdays, isCreating, isImporting } = useBirthdays();
  const [, setLocation] = useLocation();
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

  const handleAddBirthday = async (name: string, birthDate: string, tag: BirthdayTag) => {
    try {
      await createBirthday({ name, birthDate, tag });
      showToast(t.addBirthday.addedSuccess, "success");
      setTimeout(() => setLocation("/"), 1500);
    } catch {
      showToast("Error", "error");
    }
  };

  const handleImportExcel = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split("\n").filter(line => line.trim());
      
      if (lines.length < 2) {
        showToast("El archivo está vacío o no tiene datos", "error");
        return;
      }

      const birthdaysData: Array<{ name: string; birthDate: string; tag: BirthdayTag }> = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map(v => v.trim().replace(/"/g, ""));
        if (values.length >= 2) {
          const name = values[0];
          let birthDate = values[1];
          const tag = (values[2] as BirthdayTag) || "other";
          
          if (birthDate.includes("/")) {
            const parts = birthDate.split("/");
            if (parts.length === 3) {
              birthDate = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
            }
          }
          
          if (name && birthDate) {
            birthdaysData.push({ name, birthDate, tag });
          }
        }
      }

      if (birthdaysData.length === 0) {
        showToast("No se encontraron datos válidos", "error");
        return;
      }

      const result = await importBirthdays(birthdaysData);
      showToast(`${result.count} ${t.import.contactsImported}`, "success");
      setTimeout(() => setLocation("/"), 1500);
    } catch {
      showToast("Error al importar", "error");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={handleLogout} isAdmin={isAdmin} />

      <main className="mx-auto max-w-xl px-4 py-8 md:px-8">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">{t.addBirthday.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="manual" className="gap-2" data-testid="tab-manual">
                  <UserPlus className="h-4 w-4" />
                  {t.addBirthday.manualTab}
                </TabsTrigger>
                <TabsTrigger value="excel" className="gap-2" data-testid="tab-excel">
                  <FileSpreadsheet className="h-4 w-4" />
                  {t.addBirthday.importTab}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="manual" className="mt-0">
                <AddBirthdayForm
                  onSubmit={handleAddBirthday}
                  isLoading={isCreating}
                  showCard={false}
                />
              </TabsContent>
              
              <TabsContent value="excel" className="mt-0">
                <ExcelImport
                  onImport={handleImportExcel}
                  isLoading={isImporting}
                  showCard={false}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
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
