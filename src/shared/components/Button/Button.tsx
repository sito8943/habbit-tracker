import { Button as SitoButton } from "@sito/ui";
import { SITO_VARIANT } from "./constants";
import type { BaseButtonPropsType } from "./types";

const Button = ({
  color = "primary",
  type = "button",
  variant = "text",
  ...props
}: BaseButtonPropsType) => {
  return <SitoButton {...props} type={type} color={color} variant={SITO_VARIANT[variant]} />;
};

export default Button;
