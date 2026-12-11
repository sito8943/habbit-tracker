import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Fab } from "@/shared/components/Fab";
import { HabitDialog } from "@/features/habits/components/HabitDialog";

/** Floating button plus the new habit dialog it opens; used by Today and Calendar */
const NewHabitFab = () => {
  const { t } = useTranslation("habits");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Fab label={t("fab.label")} onClick={() => setOpen(true)} />
      <HabitDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default NewHabitFab;
