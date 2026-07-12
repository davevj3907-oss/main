import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Leaf, Target, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Leaf className="logo-icon" />
        <h2>EcoSphere</h2>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/carbon" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
          <Target size={20} />
          <span>Carbon Tracker</span>
        </NavLink>
        <NavLink to="/challenges" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
          <Leaf size={20} />
          <span>Challenges</span>
        </NavLink>
        <NavLink to="/governance" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
          <ShieldCheck size={20} />
          <span>Governance</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="logout-btn">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
