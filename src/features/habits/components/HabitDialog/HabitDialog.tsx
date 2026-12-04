import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog } from "@sito/ui";
import { useId } from "react";
import { Button } from "../../../../shared/components/Button";
import { HABIT_NAME_MAX_LENGTH, useHabitDialog } from "../../hooks";
import { HabitColorField } from "../HabitColorField";
import { HabitField } from "../HabitField";
import { HabitFrequencyField } from "../HabitFrequencyField";
import { HABIT_DIALOG_TEXT } from "./constants";
import type { HabitDialogProps } from "./types";
import { getActiveCount } from "./utils";
import "./styles.css";

/** Create a habit, or edit the one given: name, colour, frequency, time and goal */
const HabitDialog = ({ open, habit, onClose }: HabitDialogProps) => {
  const {
    values,
    isEdit,
    isSaving,
    canSave,
    error,
    onNameChange,
    onColorSelect,
    onFrequencySelect,
    onWeekdayToggle,
    onCountChange,
    onTimeChange,
    onGoalChange,
    onSubmit,
  } = useHabitDialog({ open, habit, onClose });
  const fieldId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      initialFocus="first-input"
      className="habit-dialog"
      title={isEdit ? HABIT_DIALOG_TEXT.titleEdit : HABIT_DIALOG_TEXT.titleNew}
      closeLabel={HABIT_DIALOG_TEXT.close}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <div className="habit-dialog__sections">
        <HabitField
          id={`${fieldId}-name`}
          label={HABIT_DIALOG_TEXT.name}
          placeholder={HABIT_DIALOG_TEXT.namePlaceholder}
          maxLength={HABIT_NAME_MAX_LENGTH}
          autoComplete="off"
          required
          value={values.name}
          onValueChange={onNameChange}
        />
        <HabitColorField value={values.color} onSelect={onColorSelect} />
        <HabitFrequencyField
          frequency={values.frequency}
          weekdays={values.weekdays}
          count={getActiveCount(values)}
          onFrequencySelect={onFrequencySelect}
          onWeekdayToggle={onWeekdayToggle}
          onCountChange={onCountChange}
        />
        <div className="habit-dialog__row">
          <HabitField
            id={`${fieldId}-time`}
            type="time"
            label={HABIT_DIALOG_TEXT.time}
            hint={HABIT_DIALOG_TEXT.timeHint}
            value={values.time}
            onValueChange={onTimeChange}
          />
          <HabitField
            id={`${fieldId}-goal`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            label={HABIT_DIALOG_TEXT.goal}
            hint={HABIT_DIALOG_TEXT.goalHint}
            placeholder={HABIT_DIALOG_TEXT.goalPlaceholder}
            value={values.goal}
            onValueChange={onGoalChange}
          />
        </div>
      </div>
      {error ? (
        <p role="alert" className="habit-dialog__error">
          {error.message}
        </p>
      ) : null}
      <div className="habit-dialog__footer">
        <div className="habit-dialog__actions">
          <Button type="submit" variant="filled" color="primary" disabled={!canSave || isSaving}>
            {isSaving ? HABIT_DIALOG_TEXT.saving : HABIT_DIALOG_TEXT.save}
          </Button>
          <Button variant="outlined" color="primary" disabled={isSaving} onClick={onClose}>
            {HABIT_DIALOG_TEXT.cancel}
          </Button>
        </div>
        <p className="habit-dialog__later">{HABIT_DIALOG_TEXT.later}</p>
      </div>
    </Dialog>
  );
};

export default HabitDialog;
