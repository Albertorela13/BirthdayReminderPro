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

export default function AddBirthdayForm({
  onSubmit,
  isLoading = false,
  showCard = true,
}: AddBirthdayFormProps) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [tag, setTag] = useState<BirthdayTag>("other");
  const [errors, setErrors] = useState<{ name?: string; birthDate?: string }>({});

  const validate = () => {
    const newErrors: { name?: string; birthDate?: string } = {};
    if (!name.trim()) {
      newErrors.name = t.validation.required;
    }
    if (!birthDate) {
      newErrors.birthDate = t.validation.required;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(name.trim(), birthDate, tag);
      setName("");
      setBirthDate("");
      setTag("other");
      setErrors({});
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
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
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
