import { Navigate, Outlet } from "react-router";
import { SplashScreen } from "../../../../shared/components";
import { AppRoute } from "../../../../shared/utils/routes";
import { useAccount } from "../../providers/AccountProvider";

/**
 * Route guard: renders the nested routes only with a session or in guest mode
 */
const RequireAuth = () => {
  const { hasAccess, isLoading } = useAccount();

  if (isLoading) {
    return <SplashScreen />;
  }

  if (!hasAccess) {
    return <Navigate to={AppRoute.Auth} replace />;
  }

  return <Outlet />;
};

export default RequireAuth;
