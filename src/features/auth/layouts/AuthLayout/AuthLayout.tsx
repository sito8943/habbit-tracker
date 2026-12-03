import { Outlet } from "react-router";
import { AUTH_LAYOUT_TITLE } from "./constants";
import "./styles.css";

const AuthLayout = () => {
  return (
    <main className="auth-layout">
      <div className="auth-layout__card">
        <h1 className="auth-layout__title">{AUTH_LAYOUT_TITLE}</h1>
        <Outlet />
      </div>
    </main>
  );
};

export default AuthLayout;
