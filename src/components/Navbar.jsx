import { Link, NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/authContext';
import Avatar from './Avatar';
import { HomeIcon, LogoutIcon, UserIcon } from './icons';

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg font-black text-white">R</span>
          <span className="hidden text-lg font-bold tracking-tight text-slate-900 sm:inline">Route Posts</span>
        </Link>

        <div className="flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            <HomeIcon />
            <span className="hidden sm:inline">Home</span>
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            <UserIcon />
            <span className="hidden sm:inline">Profile</span>
          </NavLink>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/profile" className="hidden items-center gap-2 rounded-xl px-2 py-1 hover:bg-slate-100 md:flex">
            <Avatar src={user?.photo} name={user?.name} size="sm" />
            <span className="max-w-32 truncate text-sm font-semibold text-slate-700">{user?.name}</span>
          </Link>
          <button type="button" onClick={handleLogout} className="btn-ghost text-red-600 hover:bg-red-50" title="Log out">
            <LogoutIcon />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
