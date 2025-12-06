import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import AddBirthdayForm from "@/components/AddBirthdayForm";
import ExcelImport from "@/components/ExcelImport";
import Toast, { ToastType } from "@/components/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, FileSpreadsheet } from "lucide-react";
import { BirthdayTag } from "@/components/BirthdayCard";
import { useLanguage } from "@/lib/i18n";

interface AddBirthdayPageProps {
  userEmail: string;
  onLogout: () => void;
  onAddBirthday: (name: string, birthDate: string, tag: BirthdayTag) => Promise<void>;
  onImportExcel: (file: File) => Promise<number>;
}

export default function AddBirthdayPage({
  userEmail,
  onLogout,
  onAddBirthday,
  onImportExcel,
}: AddBirthdayPageProps) {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [isAddingBirthday, setIsAddingBirthday] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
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

  const handleAddBirthday = async (name: string, birthDate: string, tag: BirthdayTag) => {
    setIsAddingBirthday(true);
    try {
      await onAddBirthday(name, birthDate, tag);
      showToast(t.addBirthday.addedSuccess, "success");
      setTimeout(() => setLocation("/"), 1500);
    } catch {
      showToast("Error", "error");
    } finally {
      setIsAddingBirthday(false);
    }
  };

  const handleImportExcel = async (file: File) => {
    setIsImporting(true);
    try {
      const count = await onImportExcel(file);
      showToast(`${count} ${t.import.contactsImported}`, "success");
      setTimeout(() => setLocation("/"), 1500);
    } catch {
      showToast("Error", "error");
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={onLogout} />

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
                  isLoading={isAddingBirthday}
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
