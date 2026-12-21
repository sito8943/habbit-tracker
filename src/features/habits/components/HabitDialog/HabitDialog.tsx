import { faTriangleExclamation, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog } from "@sito/ui";
import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/Button";
import { HABIT_NAME_MAX_LENGTH, useHabitDialog } from "@/features/habits/hooks";
import { HabitCategoryField } from "@/features/habits/components/HabitCategoryField";
import { HabitColorField } from "@/features/habits/components/HabitColorField";
import { HabitField } from "@/features/habits/components/HabitField";
import { HabitFrequencyField } from "@/features/habits/components/HabitFrequencyField";
import { HabitKindField } from "@/features/habits/components/HabitKindField";
import { IconPicker } from "@/features/habits/components/IconPicker";
import { HabitKind } from "@/features/habits/models";
import type { HabitDialogProps } from "./types";
import { getActiveCount } from "./utils";
import "./styles.css";

/** Create a habit, or edit the one given: name, colour, icon, category, kind, frequency, time and goal */
const HabitDialog = ({ open, habit, onClose }: HabitDialogProps) => {
  const {
    values,
    categories,
    isEdit,
    isSaving,
    nameError,
    goalInvalid,
    hasInvalidFields,
    rejectedSubmits,
    error,
    onNameChange,
    onNameBlur,
    onColorSelect,
    onIconSelect,
    onKindSelect,
    onFrequencySelect,
    onWeekdayToggle,
    onCountChange,
    onTimeChange,
    onGoalChange,
    onEndDateChange,
    onCategorySelect,
    onSubmit,
  } = useHabitDialog({ open, habit, onClose });
  const { t } = useTranslation("habits");
  const fieldId = useId();
  const isQuit = values.kind === HabitKind.Quit;
  const sectionsRef = useRef<HTMLDivElement>(null);

  // After a rejected submit, the first invalid field takes focus (the alert above names the problem)
  useEffect(() => {
    if (rejectedSubmits === 0) return;
    sectionsRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [rejectedSubmits]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      initialFocus="first-input"
      className="habit-dialog"
      title={isEdit ? t("dialog.titleEdit") : t("dialog.titleNew")}
      closeLabel={t("actions.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      {error || hasInvalidFields ? (
        <p role="alert" className="habit-dialog__error">
          <FontAwesomeIcon icon={faTriangleExclamation} />
          {error ? error.message : t("dialog.invalidFields")}
        </p>
      ) : null}
      <div ref={sectionsRef} className="habit-dialog__sections">
        <HabitField
          id={`${fieldId}-name`}
          label={t("dialog.name")}
          placeholder={t("dialog.namePlaceholder")}
          maxLength={HABIT_NAME_MAX_LENGTH}
          autoComplete="off"
          aria-required="true"
          value={values.name}
          error={nameError ? t("dialog.nameRequired") : undefined}
          onBlur={onNameBlur}
          onValueChange={onNameChange}
        />
        <HabitColorField value={values.color} onSelect={onColorSelect} />
        <IconPicker value={values.icon} color={values.color} onSelect={onIconSelect} />
        <HabitCategoryField
          categories={categories}
          value={values.categoryId}
          onSelect={onCategorySelect}
        />
        <HabitKindField value={values.kind} onSelect={onKindSelect} />
        {isQuit ? null : (
          <HabitFrequencyField
            frequency={values.frequency}
            weekdays={values.weekdays}
            count={getActiveCount(values)}
            onFrequencySelect={onFrequencySelect}
            onWeekdayToggle={onWeekdayToggle}
            onCountChange={onCountChange}
          />
        )}
        <div className="habit-dialog__row">
          <HabitField
            id={`${fieldId}-time`}
            type="time"
            label={t("dialog.time")}
            hint={t("dialog.timeHint")}
            value={values.time}
            onValueChange={onTimeChange}
          />
          <HabitField
            id={`${fieldId}-goal`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            label={t("dialog.goal")}
            hint={isQuit ? t("dialog.goalHintQuit") : t("dialog.goalHint")}
            placeholder={isQuit ? t("dialog.goalPlaceholderQuit") : t("dialog.goalPlaceholder")}
            invalid={goalInvalid}
            value={values.goal}
            onValueChange={onGoalChange}
          />
        </div>
        <HabitField
          id={`${fieldId}-end-date`}
          type="date"
          min={values.minEndDate}
          label={t("dialog.endDate")}
          hint={t("dialog.endDateHint")}
          invalid={values.endDate !== "" && values.endDate < values.minEndDate}
          value={values.endDate}
          onValueChange={onEndDateChange}
        />
      </div>
      <div className="habit-dialog__footer">
        <div className="habit-dialog__actions">
          <Button
            type="submit"
            variant="filled"
            color="primary"
            loading={isSaving}
            loadingLabel={t("dialog.saving")}
          >
            {t("dialog.save")}
          </Button>
          <Button variant="outlined" color="primary" disabled={isSaving} onClick={onClose}>
            {t("actions.cancel")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default HabitDialog;
