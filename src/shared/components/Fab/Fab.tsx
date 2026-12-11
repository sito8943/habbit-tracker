import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/shared/components/Button";
import type { FabProps } from "./types";
import "./styles.css";

/** Floating action button, bottom right; icon only on narrow screens */
export const Fab = ({ label, icon = faPlus, onClick }: FabProps) => (
  <Button variant="filled" color="primary" className="fab" aria-label={label} onClick={onClick}>
    <FontAwesomeIcon icon={icon} />
    <span className="fab__label">{label}</span>
  </Button>
);
