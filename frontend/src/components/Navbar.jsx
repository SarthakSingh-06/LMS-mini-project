import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">LMS Portal</div>
      <div className="nav-links">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/courses">Courses</NavLink>
        <NavLink to="/assignments">Assignments</NavLink>
        <NavLink to="/quizzes">Quizzes</NavLink>
        <NavLink to="/grades">Gradebook</NavLink>
        {user.role === 'admin' && <NavLink to="/users">Users</NavLink>}
        {(user.role === 'admin' || user.role === 'instructor') && (
          <NavLink to="/reports">Reports</NavLink>
        )}
        <span className="badge">{user.name} ({user.role})</span>
        <button className="btn btn-sm btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
