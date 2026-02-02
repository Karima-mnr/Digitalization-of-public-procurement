import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import LandingPage from './landingPage';
import Login from './landingPage/login';
import Register from './landingPage/register';

import VendorLayout from './suppliers/commpenent/VendorLayout';
import VendorDashboard from './suppliers';
import Projects from './suppliers/project/project';
import Fournisseurs from './admin/fournisseurs/index'
import MyQuotes from './suppliers/project/myQuotes';

import Layout from './admin/components/Layout';
import AdminRoutes from './admin';

function App() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/supplier" element={<VendorLayout />}>
          <Route index element={<VendorDashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="fournisseurs" element={<Fournisseurs />} />
          <Route path="quotes" element={<MyQuotes />} />
        </Route>

        <Route
          path="/admin/*"
          element={
              <AdminRoutes />
          }
        />

        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </Router>
  );
}

export default App;
