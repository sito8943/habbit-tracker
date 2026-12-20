import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog } from "@sito/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/Button";
import { CATEGORY_NAME_MAX_LENGTH } from "@/features/categories/models";
import { useCategoryDialog } from "@/features/categories/hooks";
import { HabitColorField } from "@/features/habits/components/HabitColorField";
import { HabitField } from "@/features/habits/components/HabitField";
import type { CategoryDialogProps } from "./types";
import "./styles.css";

/** Create a category, or edit the one given: name and colour (the icon is kept as it is) */
const CategoryDialog = ({ open, category, onClose }: CategoryDialogProps) => {
  const { values, isEdit, isSaving, canSave, error, onNameChange, onColorSelect, onSubmit } =
    useCategoryDialog({ open, category, onClose });
  const { t } = useTranslation("categories");
  const fieldId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      initialFocus="first-input"
      title={isEdit ? t("dialog.titleEdit") : t("dialog.titleNew")}
      closeLabel={t("actions.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <div className="category-dialog__sections">
        <HabitField
          id={`${fieldId}-name`}
          label={t("dialog.name")}
          placeholder={t("dialog.namePlaceholder")}
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          autoComplete="off"
          required
          value={values.name}
          onValueChange={onNameChange}
        />
        <HabitColorField value={values.color} onSelect={onColorSelect} />
      </div>
      {error ? (
        <p role="alert" className="category-dialog__error">
          {error.message}
        </p>
      ) : null}
      <div className="category-dialog__actions">
        <Button
          type="submit"
          variant="filled"
          color="primary"
          disabled={!canSave}
          loading={isSaving}
          loadingLabel={t("dialog.saving")}
        >
          {t("dialog.save")}
        </Button>
        <Button variant="outlined" color="primary" disabled={isSaving} onClick={onClose}>
          {t("actions.cancel")}
        </Button>
      </div>
    </Dialog>
  );
};

export default CategoryDialog;
