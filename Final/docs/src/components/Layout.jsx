import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';
import { useAuth } from '../context/AuthContext';
import { Navigate, Outlet } from 'react-router-dom';

const Layout = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading-screen">Loading EcoSphere...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <header className="topbar">
          <div className="user-info">
            <span className="role-badge">{user.role}</span>
            <span className="user-name">{user.name}</span>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
