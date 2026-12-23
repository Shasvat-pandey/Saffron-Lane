import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import './AdminLayout.css';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location]);

  // Lock body scroll & close on Escape while mobile drawer is open
  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    localStorage.removeItem('saffron_user');
    localStorage.removeItem('saffron_token');
    setSidebarOpen(false);
    navigate('/admin-xyz/login');
  };

  const navLinkClass = ({ isActive }) =>
    isActive ? 'admin-nav-link active' : 'admin-nav-link';

  return (
    <div className="admin-container">
      {/* Mobile / Tablet Top Header Bar (hidden on 1024px+ desktop) */}
      <header className={`admin-mobile-header ${sidebarOpen ? 'menu-open' : ''}`}>
        <button
          type="button"
          className={`admin-hamburger ${sidebarOpen ? 'active' : ''}`}
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={sidebarOpen}
          aria-controls="admin-sidebar-nav"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className="admin-brand admin-brand-mobile">
          <span className="star">✦</span> SAFFRON ADMIN
        </div>
      </header>

      {/* Backdrop Overlay when mobile drawer is open */}
      {sidebarOpen && (
        <div
          className="admin-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Slide-in Sidebar Drawer (mobile/tablet) / Fixed Sidebar (1024px+) */}
      <aside
        id="admin-sidebar-nav"
        className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label="Admin Navigation"
      >
        <div className="admin-brand admin-brand-desktop">
          <span className="star">✦</span> SAFFRON ADMIN
        </div>

        <div className="admin-nav" role="navigation" aria-label="Admin menu">
          <NavLink to="/admin-xyz/dashboard" className={navLinkClass} onClick={() => setSidebarOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/admin-xyz/reservations" className={navLinkClass} onClick={() => setSidebarOpen(false)}>
            Reservations
          </NavLink>
          <NavLink to="/admin-xyz/menu" className={navLinkClass} onClick={() => setSidebarOpen(false)}>
            Menu Manager
          </NavLink>
          <NavLink to="/admin-xyz/settings" className={navLinkClass} onClick={() => setSidebarOpen(false)}>
            Settings
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link logout-btn signout-btn-gold"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
