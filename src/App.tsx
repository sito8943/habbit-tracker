import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { RequireAuth } from "./features/auth/components";
import { DataChoices } from "./features/privacy";
import { SplashScreen, UpdateDialog } from "./shared/components";
import { AppRoute } from "./shared/utils/routes";

const View = lazy(() => import("./shared/layouts/View"));
const Home = lazy(() => import("./features/habits/views/Home"));
const HabitDetail = lazy(() => import("./features/habits/views/HabitDetail/HabitDetail"));
const Calendar = lazy(() => import("./features/calendar/views/Calendar"));
const Categories = lazy(() => import("./features/categories/views/Categories/Categories"));
const Settings = lazy(() => import("./features/settings/views/Settings"));
const AuthLayout = lazy(() => import("./features/auth/layouts/AuthLayout/AuthLayout"));
const SignIn = lazy(() => import("./features/auth/views/SignIn/SignIn"));
const Recovery = lazy(() => import("./features/auth/views/Recovery/Recovery"));
const UpdatePassword = lazy(() => import("./features/auth/views/UpdatePassword/UpdatePassword"));
const SignOut = lazy(() => import("./features/auth/views/SignOut/SignOut"));

const App = () => {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

  return (
    <BrowserRouter basename={basename}>
      <Suspense fallback={<SplashScreen />}>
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
              <Route path={AppRoute.Categories} element={<Categories />} />
              <Route path={AppRoute.Settings} element={<Settings />} />
              <Route path={AppRoute.HabitDetail} element={<HabitDetail />} />
            </Route>
          </Route>

          <Route path={AppRoute.NotFound} element={<Navigate to={AppRoute.Home} replace />} />
        </Routes>
      </Suspense>
      <UpdateDialog />
      <DataChoices />
    </BrowserRouter>
  );
};

export default App;
