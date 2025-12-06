import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import AddBirthdayPage from "@/pages/AddBirthdayPage";
import EmailSettingsPage from "@/pages/EmailSettingsPage";
import AuthPage from "@/pages/Auth";
import { EmailSettingsData } from "@/components/EmailSettings";
import { BirthdayTag } from "@/components/BirthdayCard";

interface Birthday {
  id: number;
  name: string;
  birthDate: string;
  tag: BirthdayTag;
}

const getMockBirthdays = (): Birthday[] => {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const inThreeDays = new Date(today);
  inThreeDays.setDate(today.getDate() + 3);
  const inThreeDaysStr = `${inThreeDays.getFullYear()}-${String(inThreeDays.getMonth() + 1).padStart(2, "0")}-${String(inThreeDays.getDate()).padStart(2, "0")}`;

  const inTenDays = new Date(today);
  inTenDays.setDate(today.getDate() + 10);
  const inTenDaysStr = `${inTenDays.getFullYear()}-${String(inTenDays.getMonth() + 1).padStart(2, "0")}-${String(inTenDays.getDate()).padStart(2, "0")}`;

  return [
    { id: 1, name: "Maria Garcia", birthDate: todayStr, tag: "family" },
    { id: 2, name: "Juan Perez", birthDate: inThreeDaysStr, tag: "friends" },
    { id: 3, name: "Ana Martinez", birthDate: inTenDaysStr, tag: "work" },
    { id: 4, name: "Carlos Lopez", birthDate: "1990-03-15", tag: "friends" },
    { id: 5, name: "Laura Sanchez", birthDate: "1988-07-22", tag: "other" },
  ];
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [birthdays, setBirthdays] = useState<Birthday[]>(getMockBirthdays());
  const [emailSettings, setEmailSettings] = useState<EmailSettingsData | undefined>();

  useEffect(() => {
    const savedEmail = localStorage.getItem("userEmail");
    if (savedEmail) {
      setIsAuthenticated(true);
      setUserEmail(savedEmail);
    }
  }, []);

  const handleLogin = (email: string) => {
    setIsAuthenticated(true);
    setUserEmail(email);
    localStorage.setItem("userEmail", email);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserEmail(null);
    localStorage.removeItem("userEmail");
  };

  const handleAddBirthday = async (name: string, birthDate: string, tag: BirthdayTag) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const newBirthday: Birthday = {
      id: Date.now(),
      name,
      birthDate,
      tag,
    };
    setBirthdays((prev) => [...prev, newBirthday]);
  };

  const handleUpdateBirthday = async (id: number, name: string, birthDate: string, tag: BirthdayTag) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setBirthdays((prev) =>
      prev.map((b) => (b.id === id ? { ...b, name, birthDate, tag } : b))
    );
  };

  const handleDeleteBirthday = async (id: number) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setBirthdays((prev) => prev.filter((b) => b.id !== id));
  };

  const handleImportExcel = async (file: File): Promise<number> => {
    console.log("Importing file:", file.name);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const mockImportedBirthdays: Birthday[] = [
      { id: Date.now(), name: "Pedro Ruiz", birthDate: "1992-04-18", tag: "work" },
      { id: Date.now() + 1, name: "Elena Torres", birthDate: "1985-11-30", tag: "friends" },
    ];

    setBirthdays((prev) => [...prev, ...mockImportedBirthdays]);
    return mockImportedBirthdays.length;
  };

  const handleSaveEmailSettings = async (settings: EmailSettingsData) => {
    console.log("Saving email settings:", settings);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setEmailSettings(settings);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          {isAuthenticated && userEmail ? (
            <Switch>
              <Route path="/">
                <Dashboard
                  userEmail={userEmail}
                  onLogout={handleLogout}
                  birthdays={birthdays}
                  onUpdateBirthday={handleUpdateBirthday}
                  onDeleteBirthday={handleDeleteBirthday}
                />
              </Route>
              <Route path="/add">
                <AddBirthdayPage
                  userEmail={userEmail}
                  onLogout={handleLogout}
                  onAddBirthday={handleAddBirthday}
                  onImportExcel={handleImportExcel}
                />
              </Route>
              <Route path="/email">
                <EmailSettingsPage
                  userEmail={userEmail}
                  onLogout={handleLogout}
                  onSaveSettings={handleSaveEmailSettings}
                  currentSettings={emailSettings}
                />
              </Route>
              <Route component={NotFound} />
            </Switch>
          ) : (
            <AuthPage onLogin={handleLogin} />
          )}
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
