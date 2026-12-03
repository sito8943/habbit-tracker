import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { RequireAuth } from "./features/auth/components";
import { AppRoute } from "./shared/utils/routes";
import "./App.css";

const View = lazy(() => import("./shared/layouts/View"));
const Home = lazy(() => import("./features/habits/views/Home"));
const Calendar = lazy(() => import("./features/calendar/views/Calendar"));
const AuthLayout = lazy(() => import("./features/auth/layouts/AuthLayout/AuthLayout"));
const SignIn = lazy(() => import("./features/auth/views/SignIn/SignIn"));
const Recovery = lazy(() => import("./features/auth/views/Recovery/Recovery"));
const UpdatePassword = lazy(() => import("./features/auth/views/UpdatePassword/UpdatePassword"));
const SignOut = lazy(() => import("./features/auth/views/SignOut/SignOut"));

const RouteFallback = () => <p className="app__route-fallback">Loading...</p>;

const App = () => {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

  return (
    <BrowserRouter basename={basename}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path={AppRoute.Auth} element={<SignIn />} />
            <Route path={AppRoute.Recovery} element={<Recovery />} />
            <Route path={AppRoute.UpdatePassword} element={<UpdatePassword />} />
            <Route path={AppRoute.SignOut} element={<SignOut />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path={AppRoute.Home} element={<View />}>
              <Route index element={<Home />} />
              <Route path={AppRoute.Calendar} element={<Calendar />} />
            </Route>
          </Route>

          <Route path={AppRoute.NotFound} element={<Navigate to={AppRoute.Home} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
