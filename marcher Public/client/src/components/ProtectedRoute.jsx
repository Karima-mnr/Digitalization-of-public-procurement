import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

function isJwtExpired(token) {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload.exp) return false;
    return Date.now() / 1000 > payload.exp;
  } catch (e) {
    return true;
  }
}

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const isDeleted = localStorage.getItem('isDeleted');

    if (!token) {
      setAllowed(false);
      setChecking(false);
      return;
    }

    if (isDeleted === 'true' || isDeleted === '1') {
      setAllowed(false);
      setChecking(false);
      return;
    }

    if (isJwtExpired(token)) {
      // token expired — clear and force login
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setAllowed(false);
      setChecking(false);
      return;
    }

    if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
      setAllowed(false);
    } else {
      setAllowed(true);
    }

    setChecking(false);
  }, [allowedRoles]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600">Checking authentication...</div>
      </div>
    );
  }

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const isDeleted = localStorage.getItem('isDeleted');

  if (!token) return <Navigate to="/login" replace />;

  if (isDeleted === 'true' || isDeleted === '1') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-6 rounded shadow text-center">
          <h2 className="text-xl font-bold">Account Disabled</h2>
          <p className="mt-2">Your account has been deactivated. Contact an administrator.</p>
        </div>
      </div>
    );
  }

  if (!allowed) {
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'vendor') return <Navigate to="/supplier" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
