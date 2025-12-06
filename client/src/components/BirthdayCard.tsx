import { Cake, Calendar, Users, Heart, Briefcase, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n";

export type BirthdayTag = "family" | "friends" | "work" | "other";

interface BirthdayCardProps {
  id: number;
  name: string;
  birthDate: string;
  tag: BirthdayTag;
  onClick: (id: number) => void;
}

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

const tagIcons: Record<BirthdayTag, typeof Heart> = {
  family: Heart,
  friends: Users,
  work: Briefcase,
  other: User,
};

const tagColors: Record<BirthdayTag, string> = {
  family: "bg-pink-500/10 text-pink-500 border-pink-500/20",
  friends: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  work: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  other: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

export default function BirthdayCard({
  id,
  name,
  birthDate,
  tag,
  onClick,
}: BirthdayCardProps) {
  const { t, language } = useLanguage();
  const daysUntil = getDaysUntilBirthday(birthDate);
  const isToday = daysUntil === 0;
  const isUpcoming = daysUntil <= 7 && !isToday;
  const nextAge = calculateAge(birthDate);

  const TagIcon = tagIcons[tag];

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === "es" ? "es-ES" : "en-GB", {
      day: "numeric",
      month: "long",
    });
  };

  return (
    <Card
      className={`group relative overflow-visible p-4 transition-all duration-200 cursor-pointer hover-elevate active-elevate-2 ${
        isToday ? "border-l-4 border-l-primary bg-primary/5" : ""
      }`}
      onClick={() => onClick(id)}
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
              <Badge
                variant="outline"
                className={`text-xs ${tagColors[tag]}`}
                data-testid={`badge-tag-${id}`}
              >
                <TagIcon className="mr-1 h-3 w-3" />
                {t.tags[tag]}
              </Badge>
              {isToday && (
                <Badge
                  variant="default"
                  className="animate-pulse"
                  data-testid={`badge-today-${id}`}
                >
                  {t.birthdays.todayLabel}
                </Badge>
              )}
              {isUpcoming && (
                <Badge
                  variant="secondary"
                  data-testid={`badge-upcoming-${id}`}
                >
                  {t.birthdays.soonLabel}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDate(birthDate)}</span>
              <span className="text-xs">
                {language === "es" 
                  ? `• ${t.birthdays.turnsYears} ${nextAge} años`
                  : `• ${t.birthdays.turnsYears} ${nextAge}`}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            {isToday ? (
              <span className="text-sm font-medium text-primary">
                {t.birthdays.todayIsTheDay}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">
                {t.birthdays.inDays}{" "}
                <span className="font-medium text-foreground">{daysUntil}</span>{" "}
                {daysUntil === 1 ? t.birthdays.day : t.birthdays.days}
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
