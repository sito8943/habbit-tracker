import { IconButton as SitoIconButton } from "@sito/ui";
import { SITO_VARIANT } from "./constants";
import type { IconButtonPropsType } from "./types";

const IconButton = ({
  children,
  color = "primary",
  type = "button",
  variant = "text",
  ...props
}: IconButtonPropsType) => {
  return (
    <SitoIconButton
      {...props}
      type={type}
      color={color}
      variant={SITO_VARIANT[variant]}
      icon={children}
    />
  );
};

export default IconButton;
