import { Cake, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

interface EmptyStateProps {
  onAddClick?: () => void;
}

export default function EmptyState({ onAddClick }: EmptyStateProps) {
  const { t } = useLanguage();
  
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <Cake className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="mb-2 text-xl font-semibold">{t.birthdays.noBirthdays}</h3>
      <p className="mb-6 max-w-sm text-muted-foreground">
        {t.birthdays.addFirst}
      </p>
      {onAddClick && (
        <Button onClick={onAddClick} data-testid="button-add-first">
          <Plus className="mr-2 h-4 w-4" />
          {t.addBirthday.addButton}
        </Button>
      )}
    </div>
  );
}
