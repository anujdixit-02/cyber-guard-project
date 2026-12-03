
import { Bell, Search, UserCircle } from "lucide-react";

const Navbar = () => {
  return (
    <header className="navbar">
      <div className="navbar-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search dashboard..."
        />
      </div>

      <div className="navbar-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <div className="user-profile">
          <UserCircle size={32} />
          <div>
            <strong>Admin</strong>
            <span>Security Analyst</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
