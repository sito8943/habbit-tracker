import { Button as SitoButton } from "@sito/ui";
import { Link, useMatch } from "react-router";
import type { LinkButtonPropsType } from "./types";

const LinkButton = ({ to, children }: LinkButtonPropsType) => {
  const isActive = useMatch({ path: to, end: true }) !== null;

  return (
    <SitoButton
      as={Link}
      to={to}
      color="primary"
      variant={isActive ? "submit" : "outlined"}
      aria-current={isActive ? "page" : undefined}
    >
      {children}
    </SitoButton>
  );
};

export default LinkButton;
