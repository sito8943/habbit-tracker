import type { AuthFieldProps } from "@/features/auth/components/AuthField";

export type PasswordFieldProps = Omit<AuthFieldProps, "type" | "endAdornment">;
