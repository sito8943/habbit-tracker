import clsx from "clsx";
import { LogoMark } from "@/shared/components/LogoMark";
import { APP_NAME } from "./constants";
import type { LogoProps } from "./types";
import "./styles.css";

/** App logo: the glyph above the Bebas wordmark. */
const Logo = ({ className }: LogoProps) => (
  <div className={clsx("logo", className)}>
    <LogoMark className="logo__mark" />
    <span className="logo__name">{APP_NAME}</span>
  </div>
);

export default Logo;
