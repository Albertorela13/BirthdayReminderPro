import { Trash2, Cake, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface BirthdayCardProps {
  id: number;
  name: string;
  birthDate: string;
  onDelete: (id: number) => void;
}

function getDaysUntilBirthday(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  const nextBirthday = new Date(
    today.getFullYear(),
    birth.getMonth(),
    birth.getDate()
  );

  if (nextBirthday < today) {
    nextBirthday.setFullYear(today.getFullYear() + 1);
  }

  const diffTime = nextBirthday.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
  });
}

function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age + 1;
}

export default function BirthdayCard({
  id,
  name,
  birthDate,
  onDelete,
}: BirthdayCardProps) {
  const daysUntil = getDaysUntilBirthday(birthDate);
  const isToday = daysUntil === 0 || daysUntil === 365 || daysUntil === 366;
  const isUpcoming = daysUntil <= 7 && !isToday;
  const nextAge = calculateAge(birthDate);

  return (
    <Card
      className={`group relative overflow-visible p-4 transition-all duration-200 hover-elevate ${
        isToday ? "border-l-4 border-l-primary bg-primary/5" : ""
      }`}
      data-testid={`card-birthday-${id}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full ${
              isToday
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Cake className="h-5 w-5" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-foreground">{name}</span>
              {isToday && (
                <Badge
                  variant="default"
                  className="animate-pulse"
                  data-testid={`badge-today-${id}`}
                >
                  Hoy
                </Badge>
              )}
              {isUpcoming && (
                <Badge
                  variant="secondary"
                  data-testid={`badge-upcoming-${id}`}
                >
                  Pronto
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDate(birthDate)}</span>
              <span className="text-xs">• Cumple {nextAge} años</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            {isToday ? (
              <span className="text-sm font-medium text-primary">
                Hoy es el día
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">
                En{" "}
                <span className="font-medium text-foreground">{daysUntil}</span>{" "}
                {daysUntil === 1 ? "día" : "días"}
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 transition-opacity group-hover:opacity-100"
            onClick={() => onDelete(id)}
            data-testid={`button-delete-${id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
