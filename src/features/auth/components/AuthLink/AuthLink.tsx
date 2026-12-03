import { Link } from "react-router";
import type { AuthLinkProps } from "./types";
import "./styles.css";

const AuthLink = ({ to, children }: AuthLinkProps) => {
  return (
    <Link to={to} className="auth-link">
      {children}
    </Link>
  );
};

export default AuthLink;
