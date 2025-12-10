import { useState } from "react";
import AuthForm from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";

export default function AuthPage() {
  const { login, register, loginPending, registerPending } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async (email: string, password: string) => {
    setError(undefined);
    try {
      if (mode === "login") {
        await login({ email, password });
      } else {
        await register({ email, password });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error";
      if (message.includes("401") || message.includes("Invalid")) {
        setError("Credenciales inválidas");
      } else if (message.includes("400") || message.includes("already")) {
        setError("Este email ya está registrado");
      } else {
        setError(mode === "login" ? "Error al iniciar sesión" : "Error al crear la cuenta");
      }
    }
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
      isLoading={mode === "login" ? loginPending : registerPending}
      error={error}
    />
  );
}
