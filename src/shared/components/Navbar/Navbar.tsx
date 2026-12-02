import { NavLink } from "react-router";
import clsx from "clsx";
import "./styles.css";

const getLinkClass = ({ isActive }: { isActive: boolean }): string =>
  clsx("navbar__link", { "navbar__link--active": isActive });

const Navbar = () => {
  return (
    <nav className="navbar" aria-label="Primary navigation">
      <NavLink to="/" end className={getLinkClass}>
        Today
      </NavLink>
      <NavLink to="/calendar" className={getLinkClass}>
        Calendar
      </NavLink>
    </nav>
  );
};

export default Navbar;
