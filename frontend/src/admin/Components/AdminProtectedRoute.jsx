import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const AdminProtectedRoute = () => {
  const token = localStorage.getItem('saffron_token');

  if (!token) {
    return <Navigate to="/admin-xyz/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);
    if (decoded.role !== 'admin' || decoded.exp * 1000 < Date.now()) {
      return <Navigate to="/admin-xyz/login" replace />;
    }
  } catch (error) {
    return <Navigate to="/admin-xyz/login" replace />;
  }

  return <Outlet />;
};

export default AdminProtectedRoute;