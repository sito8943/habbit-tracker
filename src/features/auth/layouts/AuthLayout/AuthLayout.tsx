import { Outlet } from "react-router";
import { ThemeToggle } from "../../../../shared/components";
import "./styles.css";

/** Full-screen auth shell: the form centered, the theme switch top right. */
const AuthLayout = () => {
  return (
    <main className="auth-layout">
      <header className="auth-layout__header">
        <ThemeToggle />
      </header>
      <Outlet />
    </main>
  );
};

export default AuthLayout;
