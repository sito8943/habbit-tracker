import { Outlet } from "react-router";
import { LanguageToggle, ThemeToggle } from "../../../../shared/components";
import "./styles.css";

/** Full-screen auth shell: the form centered, the language and theme switches top right. */
const AuthLayout = () => {
  return (
    <main className="auth-layout">
      <header className="auth-layout__header">
        <LanguageToggle />
        <ThemeToggle />
      </header>
      <Outlet />
    </main>
  );
};

export default AuthLayout;
