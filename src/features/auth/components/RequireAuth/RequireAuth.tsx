import { Navigate, Outlet } from "react-router";
import { AppRoute } from "../../../../shared/utils/routes";
import { useAccount } from "../../providers/AccountProvider";
import { REQUIRE_AUTH_LOADING_LABEL } from "./constants";
import "./styles.css";

/**
 * Route guard: renders the nested routes only with an active session
 */
const RequireAuth = () => {
  const { isAuthenticated, isLoading } = useAccount();

  if (isLoading) {
    return <p className="require-auth__fallback">{REQUIRE_AUTH_LOADING_LABEL}</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to={AppRoute.Auth} replace />;
  }

  return <Outlet />;
};

export default RequireAuth;
