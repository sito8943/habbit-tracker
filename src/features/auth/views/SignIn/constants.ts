import type { SignInFormValues } from "./types";

export const SIGN_IN_TEXT = {
  title: "Sign in",
  email: "Email",
  password: "Password",
  rememberMe: "Remember me",
  submit: "Sign in",
  submitting: "Signing in...",
  recoveryQuestion: "Forgot your password?",
  recoveryLink: "Recover it",
  guest: "Continue as guest",
} as const;

export const SIGN_IN_INITIAL_VALUES: SignInFormValues = {
  email: "",
  password: "",
  rememberMe: true,
};
