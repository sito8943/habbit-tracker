import { useHabitForm } from "../../hooks";
import { Button } from "../../../../shared/components/Button";
import { Notice } from "../../../../shared/components/Notice";
import type { HabitFormProps } from "../types";
import clsx from "clsx";
import "./styles.css";

const HabitForm = ({ onInteraction }: HabitFormProps) => {
  const {
    name,
    color,
    colors,
    error,
    isCreatingHabit,
    handleNameChange,
    handleColorSelect,
    handleSubmit,
  } = useHabitForm({ onInteraction });

  return (
    <form onSubmit={handleSubmit} className="habit-form">
      {error ? (
        <Notice role="alert" tone="error" className="habit-form__notice">
          {error.message}
        </Notice>
      ) : null}
      <div className="habit-form__input-row">
        <input
          value={name}
          onChange={handleNameChange}
          disabled={isCreatingHabit}
          placeholder="New habit..."
          className="habit-form__input"
        />
        <Button
          type="submit"
          variant="filled"
          color="primary"
          className="habit-form__add-btn"
          disabled={isCreatingHabit}
        >
          {isCreatingHabit ? "Adding..." : "Add"}
        </Button>
      </div>
      <div className="habit-form__color-picker">
        {colors.map((nextColor) => (
          <Button
            key={nextColor}
            type="button"
            onClick={() => handleColorSelect(nextColor)}
            aria-label={`Select color ${nextColor}`}
            className={clsx(
              "habit-form__color-btn",
              color === nextColor
                ? "habit-form__color-btn--active"
                : "habit-form__color-btn--inactive"
            )}
            style={{ background: nextColor }}
          />
        ))}
      </div>
    </form>
  );
};

export default HabitForm;
