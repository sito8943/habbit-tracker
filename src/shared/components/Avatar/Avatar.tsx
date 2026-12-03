import clsx from "clsx";
import type { AvatarProps } from "./types";
import { getInitials } from "./utils";
import "./styles.css";

/** Someone's initials in a circle (`?` without a name); `className` places it. */
const Avatar = ({ name, className }: AvatarProps) => (
  <span className={clsx("avatar", className)} aria-hidden="true">
    {getInitials(name) || "?"}
  </span>
);

export default Avatar;
