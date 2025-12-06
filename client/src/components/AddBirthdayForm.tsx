import { useState } from "react";
import { Plus, Loader2, User, Calendar, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n";
import { BirthdayTag } from "./BirthdayCard";

interface AddBirthdayFormProps {
  onSubmit: (name: string, birthDate: string, tag: BirthdayTag) => void;
  isLoading?: boolean;
  showCard?: boolean;
}

const formatDateInput = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

const parseDisplayToISO = (display: string): string | null => {
  const digits = display.replace(/\D/g, "");
  if (digits.length !== 8) return null;
  const day = parseInt(digits.slice(0, 2), 10);
  const month = parseInt(digits.slice(2, 4), 10);
  const year = parseInt(digits.slice(4, 8), 10);
  if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2100) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

export default function AddBirthdayForm({
  onSubmit,
  isLoading = false,
  showCard = true,
}: AddBirthdayFormProps) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [dateDisplay, setDateDisplay] = useState("");
  const [tag, setTag] = useState<BirthdayTag>("other");
  const [errors, setErrors] = useState<{ name?: string; birthDate?: string }>({});

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDateInput(e.target.value);
    setDateDisplay(formatted);
  };

  const validate = () => {
    const newErrors: { name?: string; birthDate?: string } = {};
    if (!name.trim()) {
      newErrors.name = t.validation.required;
    }
    if (!dateDisplay) {
      newErrors.birthDate = t.validation.required;
    } else {
      const isoDate = parseDisplayToISO(dateDisplay);
      if (!isoDate) {
        newErrors.birthDate = t.validation.invalidDate;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const isoDate = parseDisplayToISO(dateDisplay);
      if (isoDate) {
        onSubmit(name.trim(), isoDate, tag);
        setName("");
        setDateDisplay("");
        setTag("other");
        setErrors({});
      }
    }
  };

  const tagOptions: { value: BirthdayTag; label: string }[] = [
    { value: "family", label: t.tags.family },
    { value: "friends", label: t.tags.friends },
    { value: "work", label: t.tags.work },
    { value: "other", label: t.tags.other },
  ];

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          {t.addBirthday.nameLabel}
        </Label>
        <Input
          id="name"
          type="text"
          placeholder={t.addBirthday.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={errors.name ? "border-destructive" : ""}
          data-testid="input-name"
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthDate" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {t.addBirthday.dateLabel}
        </Label>
        <Input
          id="birthDate"
          type="tel"
          inputMode="numeric"
          placeholder="dd/mm/yyyy"
          value={dateDisplay}
          onChange={handleDateChange}
          className={errors.birthDate ? "border-destructive" : ""}
          data-testid="input-birthdate"
        />
        {errors.birthDate && (
          <p className="text-xs text-destructive">{errors.birthDate}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tag" className="flex items-center gap-2">
          <Tag className="h-4 w-4" />
          {t.addBirthday.tagLabel}
        </Label>
        <Select value={tag} onValueChange={(v) => setTag(v as BirthdayTag)} disabled={isLoading}>
          <SelectTrigger id="tag" data-testid="select-tag">
            <SelectValue placeholder={t.addBirthday.selectTag} />
          </SelectTrigger>
          <SelectContent>
            {tagOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isLoading}
        data-testid="button-add-birthday"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t.common.loading}
          </>
        ) : (
          <>
            <Plus className="mr-2 h-4 w-4" />
            {t.addBirthday.addButton}
          </>
        )}
      </Button>
    </form>
  );

  if (!showCard) {
    return formContent;
  }

  return (
    <Card className="sticky top-20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Plus className="h-5 w-5 text-primary" />
          {t.addBirthday.title}
        </CardTitle>
      </CardHeader>
      <CardContent>{formContent}</CardContent>
    </Card>
  );
}
