import { Outlet } from "react-router";
import { GuestBanner } from "../../features/auth/components";
import { Navbar } from "../components";
import "./styles.css";

const View = () => {
  return (
    <main>
      <Navbar />
      <div className="view">
        <h1 className="view__title">Focus Habit</h1>
        <GuestBanner />
        <Outlet />
      </div>
    </main>
  );
};

export default View;
