import {
  faBook,
  faBrain,
  faBriefcase,
  faDumbbell,
  faHeartPulse,
  faHouse,
  faPiggyBank,
  faUsers,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

/** Icons by Font Awesome name: the ones of the suggestions. Others show the initial instead. */
export const CATEGORY_ICONS: Record<string, IconDefinition> = {
  "heart-pulse": faHeartPulse,
  dumbbell: faDumbbell,
  brain: faBrain,
  book: faBook,
  briefcase: faBriefcase,
  house: faHouse,
  "piggy-bank": faPiggyBank,
  users: faUsers,
};
