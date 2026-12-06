import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, BookOpen, PlusCircle, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <GraduationCap size={28} />
          <span>SmartLMS</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/courses" className="nav-item">
            <BookOpen size={17} /> Courses
          </NavLink>

          {user && (
            <NavLink to="/dashboard" className="nav-item">
              <LayoutDashboard size={17} /> Dashboard
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin/create-course" className="nav-item">
              <PlusCircle size={17} /> Create Course
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <div className="user-pill">
                <User size={15} />
                <span>{user.name}</span>
                <span className={`role-badge ${user.role}`}>{user.role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
