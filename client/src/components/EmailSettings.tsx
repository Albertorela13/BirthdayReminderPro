import { useState, useEffect } from "react";
import {
  Mail,
  Bell,
  Clock,
  Save,
  Loader2,
  Eye,
  ChevronDown,
  ChevronUp,
  Cake,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

interface EmailSettingsProps {
  initialEmail?: string;
  initialEnabled?: boolean;
  initialTiming?: "same-day" | "day-before";
  initialHour?: string;
  onSave: (settings: EmailSettingsData) => void;
  isLoading?: boolean;
}

export interface EmailSettingsData {
  email: string;
  enabled: boolean;
  timing: "same-day" | "day-before";
  hour: string;
}

export default function EmailSettings({
  initialEmail = "",
  initialEnabled = true,
  initialTiming = "same-day",
  initialHour = "08:00",
  onSave,
  isLoading = false,
}: EmailSettingsProps) {
  const [email, setEmail] = useState(initialEmail);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [timing, setTiming] = useState<"same-day" | "day-before">(initialTiming);
  const [hour, setHour] = useState(initialHour);
  const [showPreview, setShowPreview] = useState(false);
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    setEmail(initialEmail);
    setEnabled(initialEnabled);
    setTiming(initialTiming);
    setHour(initialHour);
  }, [initialEmail, initialEnabled, initialTiming, initialHour]);

  const validateEmail = (email: string) => {
    if (!email.trim()) {
      return "El email es requerido";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Email inválido";
    }
    return "";
  };

  const handleSave = () => {
    const error = validateEmail(email);
    setEmailError(error);
    if (!error) {
      onSave({ email, enabled, timing, hour });
    }
  };

  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = i.toString().padStart(2, "0");
    return { value: `${h}:00`, label: `${h}:00` };
  });

  const getTimingDescription = () => {
    if (timing === "same-day") {
      return `Recibirás el email el mismo día del cumpleaños a las ${hour}`;
    }
    return `Recibirás el email un día antes del cumpleaños a las ${hour}`;
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-lg">
            <Mail className="h-5 w-5 text-primary" />
            Configuración de Email
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="email-enabled" className="text-sm font-normal text-muted-foreground">
              {enabled ? "Activado" : "Desactivado"}
            </Label>
            <Switch
              id="email-enabled"
              checked={enabled}
              onCheckedChange={setEnabled}
              data-testid="switch-email-enabled"
            />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className={`space-y-6 ${!enabled ? "opacity-50 pointer-events-none" : ""}`}>
        <div className="space-y-2">
          <Label htmlFor="reminder-email">Email de recordatorio</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="reminder-email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailError("");
              }}
              className={`pl-10 ${emailError ? "border-destructive" : ""}`}
              data-testid="input-reminder-email"
            />
          </div>
          {emailError && (
            <p className="text-xs text-destructive">{emailError}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Los recordatorios se enviarán a esta dirección
          </p>
        </div>

        <Separator />

        <div className="space-y-3">
          <Label className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            ¿Cuándo recibir el recordatorio?
          </Label>
          <RadioGroup
            value={timing}
            onValueChange={(value) => setTiming(value as "same-day" | "day-before")}
            className="space-y-2"
          >
            <div className="flex items-center space-x-3 rounded-lg border border-border p-3 hover-elevate cursor-pointer">
              <RadioGroupItem value="same-day" id="same-day" data-testid="radio-same-day" />
              <Label htmlFor="same-day" className="flex-1 cursor-pointer">
                <span className="font-medium">El mismo día</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Recibe el recordatorio el día del cumpleaños
                </p>
              </Label>
            </div>
            <div className="flex items-center space-x-3 rounded-lg border border-border p-3 hover-elevate cursor-pointer">
              <RadioGroupItem value="day-before" id="day-before" data-testid="radio-day-before" />
              <Label htmlFor="day-before" className="flex-1 cursor-pointer">
                <span className="font-medium">Un día antes</span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Recibe el recordatorio con anticipación para preparar un regalo
                </p>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reminder-hour" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Hora del recordatorio
          </Label>
          <Select value={hour} onValueChange={setHour}>
            <SelectTrigger id="reminder-hour" className="w-full" data-testid="select-hour">
              <SelectValue placeholder="Selecciona una hora" />
            </SelectTrigger>
            <SelectContent>
              {hours.map((h) => (
                <SelectItem key={h.value} value={h.value}>
                  {h.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{getTimingDescription()}</p>
        </div>

        <Separator />

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="flex w-full items-center justify-between rounded-lg border border-border p-3 text-left hover-elevate"
            data-testid="button-toggle-preview"
          >
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <span className="font-medium">Vista previa del email</span>
            </div>
            {showPreview ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>

          {showPreview && (
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="border-b border-border bg-muted/30 px-4 py-2">
                <p className="text-xs text-muted-foreground">De: Recordatorio de Cumpleaños</p>
                <p className="text-xs text-muted-foreground">Para: {email || "tu@email.com"}</p>
                <p className="text-sm font-medium mt-1">Asunto: Recordatorio de cumpleaños</p>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Cake className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">¡Hoy es un día especial!</h3>
                    <p className="text-sm text-muted-foreground">
                      {timing === "same-day" ? "Hoy" : "Mañana"} es el cumpleaños de:
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-primary/5 border border-primary/20 p-4">
                  <p className="text-xl font-bold text-primary">María García</p>
                  <p className="text-sm text-muted-foreground">Cumple 30 años</p>
                </div>

                <p className="text-sm text-muted-foreground">
                  No olvides felicitarle y hacerle saber lo especial que es.
                </p>

                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground text-center">
                    Este email fue enviado automáticamente por tu aplicación de Recordatorio de Cumpleaños
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <Button
          onClick={handleSave}
          disabled={isLoading || !enabled}
          className="w-full"
          data-testid="button-save-email-settings"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Guardar configuración
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
