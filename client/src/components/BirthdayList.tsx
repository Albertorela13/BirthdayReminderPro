import { useState } from "react";
import { Search, Calendar, Filter, Tag, Heart, Users, Briefcase, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BirthdayCard, { BirthdayTag } from "./BirthdayCard";
import EmptyState from "./EmptyState";
import { useLanguage } from "@/lib/i18n";

interface Birthday {
  id: string;
  name: string;
  birthDate: string;
  tag: BirthdayTag;
}

interface BirthdayListProps {
  birthdays: Birthday[];
  onCardClick: (id: string) => void;
  onAddClick?: () => void;
}

type TimeFilterOption = "all" | "today" | "week" | "month";
type TagFilterOption = "all" | BirthdayTag;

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

const tagIcons: Record<BirthdayTag, typeof Heart> = {
  family: Heart,
  friends: Users,
  work: Briefcase,
  other: User,
};

export default function BirthdayList({
  birthdays = [],
  onCardClick,
  onAddClick,
}: BirthdayListProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilterOption>("all");
  const [tagFilter, setTagFilter] = useState<TagFilterOption>("all");

  const timeFilterLabels: Record<TimeFilterOption, string> = {
    all: t.common.all,
    today: t.common.today,
    week: t.common.thisWeek,
    month: t.common.thisMonth,
  };

  const tagFilterLabels: Record<TagFilterOption, string> = {
    all: t.tags.allTags,
    family: t.tags.family,
    friends: t.tags.friends,
    work: t.tags.work,
    other: t.tags.other,
  };

  const filteredBirthdays = birthdays
    .filter((birthday) => {
      const matchesSearch = birthday.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const daysUntil = getDaysUntilBirthday(birthday.birthDate);

      let matchesTimeFilter = true;
      switch (timeFilter) {
        case "today":
          matchesTimeFilter = daysUntil === 0;
          break;
        case "week":
          matchesTimeFilter = daysUntil <= 7;
          break;
        case "month":
          matchesTimeFilter = daysUntil <= 30;
          break;
      }

      const matchesTagFilter = tagFilter === "all" || birthday.tag === tagFilter;

      return matchesSearch && matchesTimeFilter && matchesTagFilter;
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
            {t.birthdays.title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {birthdays.length} {birthdays.length === 1 ? t.birthdays.person : t.birthdays.people} •{" "}
            {todayCount > 0 && (
              <span className="text-primary">{todayCount} {t.common.today.toLowerCase()} • </span>
            )}
            {weekCount} {t.common.thisWeek.toLowerCase()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-48">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t.common.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="default" data-testid="button-time-filter">
                <Calendar className="mr-2 h-4 w-4" />
                {timeFilterLabels[timeFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(Object.keys(timeFilterLabels) as TimeFilterOption[]).map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => setTimeFilter(option)}
                  className={timeFilter === option ? "bg-accent" : ""}
                  data-testid={`time-filter-${option}`}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {timeFilterLabels[option]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="default" data-testid="button-tag-filter">
                <Tag className="mr-2 h-4 w-4" />
                {tagFilterLabels[tagFilter]}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setTagFilter("all")}
                className={tagFilter === "all" ? "bg-accent" : ""}
                data-testid="tag-filter-all"
              >
                <Filter className="mr-2 h-4 w-4" />
                {t.tags.allTags}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {(["family", "friends", "work", "other"] as BirthdayTag[]).map((tag) => {
                const TagIcon = tagIcons[tag];
                return (
                  <DropdownMenuItem
                    key={tag}
                    onClick={() => setTagFilter(tag)}
                    className={tagFilter === tag ? "bg-accent" : ""}
                    data-testid={`tag-filter-${tag}`}
                  >
                    <TagIcon className="mr-2 h-4 w-4" />
                    {tagFilterLabels[tag]}
                  </DropdownMenuItem>
                );
              })}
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
              tag={birthday.tag}
              onClick={onCardClick}
            />
          ))
        ) : (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              {t.birthdays.noResults} "{searchQuery}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
