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
  accountNote: "One Sito account for Focus Habit, Sito Notas and Sito Wallet.",
} as const;

export const SIGN_IN_INITIAL_VALUES: SignInFormValues = {
  email: "",
  password: "",
  rememberMe: true,
};
