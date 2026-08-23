import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import sidebarMenu from "./SidebarMenu";

function Sidebar() {
  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-dark text-white d-flex flex-column"
      style={{
        width: "260px",
        minHeight: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <div className="p-4 border-bottom">
        <h3 className="fw-bold m-0">Multi Vendor</h3>
      </div>

      <div className="p-3 d-flex flex-column gap-2">
        {sidebarMenu.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `d-flex align-items-center gap-3 px-3 py-2 rounded text-decoration-none ${
                  isActive ? "bg-primary text-white" : "text-white"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </div>
    </motion.aside>
  );
}

export default Sidebar;