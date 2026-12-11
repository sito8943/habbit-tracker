import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

export type FabProps = {
  /** Visible label from sm up; also the accessible name */
  label: string;
  /** Defaults to the plus icon */
  icon?: IconDefinition;
  onClick: () => void;
};
