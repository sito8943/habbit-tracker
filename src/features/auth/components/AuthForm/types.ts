import type { FormEventHandler, ReactNode } from "react";

export type AuthFormProps = {
  title: string;
  /** Shows a back arrow before the title; route used when there is no in-app history */
  backFallback?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  /** Submit button and other actions */
  actions: ReactNode;
  /** Helper links under the fields (recovery, back to sign in...) */
  footer?: ReactNode;
  /** Error shown above the actions */
  error?: string | null;
  /** Success message shown above the actions */
  success?: string | null;
};
