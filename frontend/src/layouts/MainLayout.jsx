import { Outlet } from "react-router-dom";

import Sidebar from "../components/navigation/Sidebar";
import Navbar from "../components/navigation/Navbar";
import Footer from "../components/navigation/Footer";

function MainLayout() {
  return (
    <div className="d-flex">

      <Sidebar />

      <div className="flex-grow-1 d-flex flex-column">

        <Navbar />

        <main
          className="flex-grow-1 p-4"
          style={{
            background: "#f8fafc",
            minHeight: "calc(100vh - 70px)",
          }}
        >
          <Outlet />
        </main>

        <Footer />

      </div>

    </div>
  );
}

export default MainLayout;