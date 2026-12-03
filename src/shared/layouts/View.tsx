import { Outlet } from "react-router";
import { GuestBanner } from "../../features/auth/components";
import { Sidebar } from "../components";
import "./styles.css";

/** Signed-in shell: sidebar on the left (top bar on small screens), the view on the right */
const View = () => {
  return (
    <div className="view">
      <Sidebar />
      <main className="view__main">
        <GuestBanner />
        <Outlet />
      </main>
    </div>
  );
};

export default View;
