import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{ backgroundColor: '#1a6b3c' }} className="text-white shadow">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="font-semibold text-lg text-white no-underline">
            🏥 LifeCare Hospital
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link to="/doctors" className={`text-white hover:text-green-200 ${isActive('/doctors') ? 'underline' : ''}`}>
              Find Doctors
            </Link>
            {user && (
              <Link to="/appointments" className={`text-white hover:text-green-200 ${isActive('/appointments') ? 'underline' : ''}`}>
                My Appointments
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className={`text-white hover:text-green-200 ${isActive('/admin') ? 'underline' : ''}`}>
                Admin Panel
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-green-200 text-xs">Hi, {user.name.split(' ')[0]}</span>
                <button
                  onClick={handleLogout}
                  className="bg-white text-green-800 text-xs px-3 py-1 rounded hover:bg-green-100"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-white hover:text-green-200 text-sm">Login</Link>
                <Link to="/register" className="bg-white text-green-800 text-xs px-3 py-1 rounded hover:bg-green-100">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden text-white text-xl" onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-green-800 px-4 py-3 text-sm space-y-2">
          <Link to="/doctors" onClick={() => setMenuOpen(false)} className="block text-white">Find Doctors</Link>
          {user && <Link to="/appointments" onClick={() => setMenuOpen(false)} className="block text-white">My Appointments</Link>}
          {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block text-white">Admin Panel</Link>}
          {user ? (
            <button onClick={handleLogout} className="block text-white">Logout</button>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block text-white">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block text-white">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
