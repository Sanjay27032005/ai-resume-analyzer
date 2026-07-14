import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Brain, History, LogOut, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  if (!user) return null;

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Brain size={18} />
          </div>
          <span>Resume<span className="text-brand-500">AI</span></span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className={`btn-ghost flex items-center gap-2 text-sm ${isActive("/dashboard") ? "text-white bg-white/5" : ""}`}
          >
            <LayoutDashboard size={16} />
            Analyze
          </Link>
          <Link
            to="/history"
            className={`btn-ghost flex items-center gap-2 text-sm ${isActive("/history") ? "text-white bg-white/5" : ""}`}
          >
            <History size={16} />
            History
          </Link>
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400 hidden sm:block">
            Hi, <span className="text-white font-medium">{user.name.split(" ")[0]}</span>
          </span>
          <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 text-sm text-red-400 hover:text-red-300">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
