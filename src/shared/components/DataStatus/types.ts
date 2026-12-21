import type { ReactNode } from "react";

export type DataStatusProps = {
  /** `loading` shows the skeleton, `error` the failure with Retry; anything else renders nothing */
  status: "loading" | "error";
  /** What is loading, read by screen readers */
  loadingLabel: string;
  /** Placeholders with the size of the real content */
  skeleton: ReactNode;
  /** What failed, in plain words */
  message: string;
  onRetry: () => void;
  /** The server's request id for the failure; none when it sent none */
  errorId?: string | undefined;
  className?: string;
};
