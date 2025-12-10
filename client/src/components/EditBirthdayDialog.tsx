import { useState, useEffect } from "react";
import { Calendar, Trash2, User, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useLanguage } from "@/lib/i18n";

export type BirthdayTag = "family" | "friends" | "work" | "other";

interface Birthday {
  id: string;
  name: string;
  birthDate: string;
  tag: BirthdayTag;
}

interface EditBirthdayDialogProps {
  birthday: Birthday | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, name: string, birthDate: string, tag: BirthdayTag) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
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

const parseISOToDisplay = (iso: string): string => {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return "";
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
};

export default function EditBirthdayDialog({
  birthday,
  open,
  onOpenChange,
  onSave,
  onDelete,
}: EditBirthdayDialogProps) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [dateDisplay, setDateDisplay] = useState("");
  const [tag, setTag] = useState<BirthdayTag>("other");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (birthday) {
      setName(birthday.name);
      setDateDisplay(parseISOToDisplay(birthday.birthDate));
      setTag(birthday.tag);
      setDateError(null);
    }
  }, [birthday]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDateInput(e.target.value);
    setDateDisplay(formatted);
    setDateError(null);
  };

  const handleSave = async () => {
    if (!birthday || !name.trim()) return;
    
    const isoDate = parseDisplayToISO(dateDisplay);
    if (!isoDate) {
      setDateError(t.validation.invalidDate);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(birthday.id, name.trim(), isoDate, tag);
      onOpenChange(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!birthday) return;

    setIsDeleting(true);
    try {
      await onDelete(birthday.id);
      setShowDeleteConfirm(false);
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const tagOptions: { value: BirthdayTag; label: string }[] = [
    { value: "family", label: t.tags.family },
    { value: "friends", label: t.tags.friends },
    { value: "work", label: t.tags.work },
    { value: "other", label: t.tags.other },
  ];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t.editDialog.title}
            </DialogTitle>
            <DialogDescription>
              {birthday?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">{t.addBirthday.nameLabel}</Label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.addBirthday.namePlaceholder}
                data-testid="input-edit-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-date" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {t.addBirthday.dateLabel}
              </Label>
              <Input
                id="edit-date"
                type="tel"
                inputMode="numeric"
                placeholder="dd/mm/yyyy"
                value={dateDisplay}
                onChange={handleDateChange}
                className={dateError ? "border-destructive" : ""}
                data-testid="input-edit-date"
              />
              {dateError && (
                <p className="text-xs text-destructive">{dateError}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-tag" className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {t.addBirthday.tagLabel}
              </Label>
              <Select value={tag} onValueChange={(v) => setTag(v as BirthdayTag)}>
                <SelectTrigger id="edit-tag" data-testid="select-edit-tag">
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
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="destructive"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isSaving || isDeleting}
              data-testid="button-delete-contact"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {t.common.delete}
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSaving || isDeleting}
              >
                {t.common.cancel}
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={!name.trim() || !dateDisplay || isSaving || isDeleting}
                data-testid="button-save-contact"
              >
                {isSaving ? t.common.loading : t.common.save}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.editDialog.deleteConfirm}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.editDialog.deleteWarning}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              {t.common.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {isDeleting ? t.common.loading : t.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
