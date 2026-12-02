import { Button } from "../../../../shared/components/Button";
import { Notice } from "../../../../shared/components/Notice";
import { useAuthPromptModal } from "../../hooks";
import type { AuthPromptModalProps } from "./types";
import clsx from "clsx";
import "./styles.css";

const AuthPromptModal = ({ isOpen, onClose }: AuthPromptModalProps) => {
  const {
    syncCodeLength,
    code,
    isRendered,
    isVisible,
    isRestoringCode,
    isApplyingCode,
    recoveryCodeInput,
    errorMessage,
    successMessage,
    applyRecoveryCode,
    handleClose,
    handleRecoveryCodeInputChange,
    showRestoreWithCode,
    showCurrentCode,
  } = useAuthPromptModal({ isOpen, onClose });

  if (!isRendered) {
    return null;
  }

  return (
    <aside
      className={clsx("auth-prompt", isVisible ? "auth-prompt--visible" : "auth-prompt--hidden")}
    >
      <section
        className={clsx(
          "auth-prompt__section",
          isVisible ? "auth-prompt__section--visible" : "auth-prompt__section--hidden"
        )}
      >
        <Button
          variant="text"
          onClick={handleClose}
          className="auth-prompt__close-btn"
          aria-label="Close recovery code prompt"
          disabled={isApplyingCode}
        >
          Close
        </Button>

        <h3 id="auth-prompt-title" className="auth-prompt__title">
          Recovery code
        </h3>
        <p className="auth-prompt__description">
          Save this code. Use it on another device to recover and sync your habits.
        </p>

        {isRestoringCode ? (
          <form className="auth-prompt__form" onSubmit={applyRecoveryCode}>
            <label className="auth-prompt__label">
              Restore with code
              <input
                autoFocus
                value={recoveryCodeInput}
                disabled={isApplyingCode}
                onChange={handleRecoveryCodeInputChange}
                placeholder="AB12"
                maxLength={syncCodeLength}
                className="auth-prompt__code-input"
              />
            </label>
            <div className="auth-prompt__btn-row">
              <Button type="submit" variant="filled" disabled={isApplyingCode}>
                {isApplyingCode ? "Loading..." : "Use code"}
              </Button>
              <Button variant="text" disabled={isApplyingCode} onClick={showCurrentCode}>
                Show my code
              </Button>
            </div>
          </form>
        ) : (
          <>
            <p className="auth-prompt__code-display">{code}</p>
            <Button
              variant="text"
              className="auth-prompt__restore-link"
              disabled={isApplyingCode}
              onClick={showRestoreWithCode}
            >
              Already have Code
            </Button>
          </>
        )}

        {errorMessage ? (
          <Notice role="alert" tone="error" className="auth-prompt__notice">
            {errorMessage}
          </Notice>
        ) : null}

        {successMessage ? (
          <Notice role="status" tone="success" className="auth-prompt__notice">
            {successMessage}
          </Notice>
        ) : null}
      </section>
    </aside>
  );
};

export default AuthPromptModal;
