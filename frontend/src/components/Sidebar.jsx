
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  ShieldAlert,
  Info,
  ShieldCheck,
} from "lucide-react";

import { checkAPIStatus } from "../services/api";

const Sidebar = () => {
  const [apiOnline, setApiOnline] = useState(null);

  useEffect(() => {
    let active = true;

    const checkStatus = async () => {
      const status = await checkAPIStatus();

      if (active) {
        setApiOnline(status);
      }
    };

    checkStatus();

    const interval = setInterval(checkStatus, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Traffic Analyzer", path: "/analyzer", icon: Activity },
    { name: "Prediction Results", path: "/results", icon: ShieldAlert },
    { name: "About Project", path: "/about", icon: Info },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={25} />
        </div>
        <div>
          <h2>CyberGuard</h2>
          <span>IoT Threat Intelligence</span>
        </div>
      </div>

      <div className="sidebar-section">MAIN MENU</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div
          className="status-dot"
          style={{
            background:
              apiOnline === null
                ? "#f59e0b"
                : apiOnline
                  ? "#35d399"
                  : "#ef4444",
          }}
        />

        <div>
          <strong>System Status</strong>
          <span>
            {apiOnline === null
              ? "Checking API..."
              : apiOnline
                ? "Backend connected"
                : "Backend offline"}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
