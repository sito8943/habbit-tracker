import { faKey } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "../../../../shared/components/Button";
import type { SyncCodeFabProps } from "./types";
import clsx from "clsx";
import "./styles.css";

const SyncCodeFab = ({ animate, onClick }: SyncCodeFabProps) => {
  return (
    <div className="sync-code-fab">
      <IconButton
        onClick={onClick}
        variant="filled"
        color="primary"
        aria-label="Open recovery code"
        title="Open recovery code"
        className={clsx("sync-code-fab__btn", { "sync-code-fab__btn--buzz": animate })}
      >
        <FontAwesomeIcon icon={faKey} />
      </IconButton>
    </div>
  );
};

export default SyncCodeFab;
