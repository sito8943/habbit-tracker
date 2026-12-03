/** localStorage key holding the signed-in user snapshot */
export const USER_STORAGE_KEY = "focus_habit_user";

/** localStorage key set while the app is used in guest mode */
export const GUEST_STORAGE_KEY = "focus_habit_guest";

/** sito-auth minimum password length */
export const MIN_PASSWORD_LENGTH = 6;

export const AUTH_ERROR_MESSAGES = {
  network: "Could not reach the server. Check your connection.",
  unknown: "Something went wrong. Try again.",
  invalidCredentials: "Invalid email or password.",
  userNotFound: "No account found for that email.",
  invalidRecoveryLink: "This recovery link is invalid or has expired.",
  emailRequired: "Email is required.",
  passwordRequired: "Password is required.",
  passwordTooShort: `Password must have at least ${MIN_PASSWORD_LENGTH} characters.`,
  passwordsDoNotMatch: "Passwords do not match.",
} as const;
