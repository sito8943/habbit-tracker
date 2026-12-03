import type { AuthFieldProps } from "../AuthField";

export type PasswordFieldProps = Omit<AuthFieldProps, "type" | "endAdornment">;
