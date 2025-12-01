import { useState } from "react";
import { Button } from "@/components/ui/button";
import DeleteConfirmDialog from "../DeleteConfirmDialog";

export default function DeleteConfirmDialogExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Abrir diálogo</Button>
      <DeleteConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => {
          console.log("Delete confirmed");
          setOpen(false);
        }}
        name="María García"
      />
    </div>
  );
}
