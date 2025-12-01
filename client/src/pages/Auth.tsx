import { useState } from "react";
import AuthForm from "@/components/AuthForm";

interface AuthPageProps {
  onLogin: (email: string) => void;
}

export default function AuthPage({ onLogin }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async (email: string, password: string) => {
    setIsLoading(true);
    setError(undefined);

    // todo: replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (mode === "login") {
      // Simulate login - in real app, this would validate credentials
      if (email && password.length >= 6) {
        onLogin(email);
      } else {
        setError("Credenciales inválidas");
      }
    } else {
      // Simulate registration
      if (email && password.length >= 6) {
        onLogin(email);
      } else {
        setError("Error al crear la cuenta");
      }
    }

    setIsLoading(false);
  };

  const handleSwitchMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setError(undefined);
  };

  return (
    <AuthForm
      mode={mode}
      onSubmit={handleSubmit}
      onSwitchMode={handleSwitchMode}
      isLoading={isLoading}
      error={error}
    />
  );
}
