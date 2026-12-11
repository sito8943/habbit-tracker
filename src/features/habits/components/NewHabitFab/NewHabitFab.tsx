import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Fab } from "@/shared/components/Fab";
import { HabitDialog } from "@/features/habits/components/HabitDialog";
import type { NewHabitFabProps } from "./types";

/**
 * Floating button plus the new habit dialog it opens; used by Today and Calendar. Uncontrolled by
 * default; pass `open` and `onOpenChange` to open it from elsewhere (Today's `n` shortcut).
 */
const NewHabitFab = ({ open, onOpenChange }: NewHabitFabProps) => {
  const { t } = useTranslation("habits");
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = open ?? innerOpen;
  const setOpen = (next: boolean) => {
    setInnerOpen(next);
    onOpenChange?.(next);
  };

  return (
    <>
      <Fab label={t("fab.label")} onClick={() => setOpen(true)} />
      <HabitDialog open={isOpen} onClose={() => setOpen(false)} />
    </>
  );
};

export default NewHabitFab;
