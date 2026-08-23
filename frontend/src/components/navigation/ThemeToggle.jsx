import { Moon, Sun } from "lucide-react";
import useTheme from "../../hooks/useTheme";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="btn btn-primary rounded-circle d-flex align-items-center justify-content-center"
      style={{
        width: "42px",
        height: "42px",
      }}
    >
      {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

export default ThemeToggle;