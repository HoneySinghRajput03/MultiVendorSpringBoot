import { Bell, Search, User } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  return (
    <nav
      className="navbar bg-white shadow-sm px-4"
      style={{ height: "70px" }}
    >
      <div className="container-fluid">

        <div
          className="d-flex align-items-center bg-light rounded px-3"
          style={{ width: "350px", height: "45px" }}
        >
          <Search size={18} />

          <input
            type="text"
            placeholder="Search..."
            className="form-control border-0 bg-transparent shadow-none"
          />
        </div>

        <div className="d-flex align-items-center gap-3">

          <button className="btn btn-light position-relative">

            <Bell size={20} />

            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            >
              3
            </span>

          </button>

          <ThemeToggle />

          <button className="btn btn-light rounded-circle">
            <User size={20} />
          </button>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;