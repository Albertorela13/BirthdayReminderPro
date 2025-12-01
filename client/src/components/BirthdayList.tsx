import { useState } from "react";
import { Search, Calendar, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BirthdayCard from "./BirthdayCard";
import EmptyState from "./EmptyState";

interface Birthday {
  id: number;
  name: string;
  birthDate: string;
}

interface BirthdayListProps {
  birthdays: Birthday[];
  onDelete: (id: number) => void;
  onAddClick?: () => void;
}

type FilterOption = "all" | "today" | "week" | "month";

function getDaysUntilBirthday(birthDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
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
  return diffDays === 365 || diffDays === 366 ? 0 : diffDays;
}

export default function BirthdayList({
  birthdays = [],
  onDelete,
  onAddClick,
}: BirthdayListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterOption>("all");

  const filterLabels: Record<FilterOption, string> = {
    all: "Todos",
    today: "Hoy",
    week: "Esta semana",
    month: "Este mes",
  };

  const filteredBirthdays = birthdays
    .filter((birthday) => {
      const matchesSearch = birthday.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const daysUntil = getDaysUntilBirthday(birthday.birthDate);

      let matchesFilter = true;
      switch (filter) {
        case "today":
          matchesFilter = daysUntil === 0;
          break;
        case "week":
          matchesFilter = daysUntil <= 7;
          break;
        case "month":
          matchesFilter = daysUntil <= 30;
          break;
      }

      return matchesSearch && matchesFilter;
    })
    .sort(
      (a, b) =>
        getDaysUntilBirthday(a.birthDate) - getDaysUntilBirthday(b.birthDate)
    );

  const todayCount = birthdays.filter(
    (b) => getDaysUntilBirthday(b.birthDate) === 0
  ).length;
  const weekCount = birthdays.filter(
    (b) => getDaysUntilBirthday(b.birthDate) <= 7
  ).length;

  if (birthdays.length === 0) {
    return <EmptyState onAddClick={onAddClick} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Cumpleaños
          </h2>
          <p className="text-sm text-muted-foreground">
            {birthdays.length} {birthdays.length === 1 ? "persona" : "personas"} •{" "}
            {todayCount > 0 && (
              <span className="text-primary">{todayCount} hoy • </span>
            )}
            {weekCount} esta semana
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="default" data-testid="button-filter">
                <Filter className="mr-2 h-4 w-4" />
                {filterLabels[filter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(Object.keys(filterLabels) as FilterOption[]).map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => setFilter(option)}
                  className={filter === option ? "bg-accent" : ""}
                  data-testid={`filter-option-${option}`}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {filterLabels[option]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="space-y-3">
        {filteredBirthdays.length > 0 ? (
          filteredBirthdays.map((birthday) => (
            <BirthdayCard
              key={birthday.id}
              id={birthday.id}
              name={birthday.name}
              birthDate={birthday.birthDate}
              onDelete={onDelete}
            />
          ))
        ) : (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              No se encontraron resultados para "{searchQuery}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
