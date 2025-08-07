import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import logoLight from "@/assets/logo-light.png";
import logoDark from "@/assets/logo-dark.png";

const Header = () => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem("darkMode") === "true";
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.setAttribute('data-bs-theme', 'dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem("darkMode", newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.setAttribute('data-bs-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-bs-theme', 'light');
    }
  };

  return (
    <header className={`${darkMode ? 'bg-dark' : 'bg-light'} border-bottom border-secondary px-4 py-3`}>
      <div className="container-fluid">
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <img src={darkMode ? logoDark : logoLight} alt="Real Estate Simulator" className="h-50" style={{ height: '48px', width: '48px' }} />
            <h1 className="h3 mb-0 text-primary fw-bold">Real Estate Simulator</h1>
          </div>
          
          <button 
            className={`btn ${darkMode ? 'btn-outline-light' : 'btn-outline-secondary'} btn-sm`}
            onClick={toggleDarkMode}
            style={{ width: '40px', height: '40px' }}
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header; 