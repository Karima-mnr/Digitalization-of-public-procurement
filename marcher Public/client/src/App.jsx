import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProjectDetailsPage from './admin/Projects/ProjectDetailsPage';
import AdminRoutes from './admin';
import Layout from './admin/components/Layout';

import Dashboard from './admin/Dashboard.jsx';

import ProjectsPage from './admin/Projects/ProjectsPage.jsx';

import AnnoncePage from './admin/annonce/AnnoncePage.jsx';
import LandingPage from './landingPage/index.jsx';
import Login from './landingPage/login.jsx';
import Register from './landingPage/register.jsx';
import VendorDashboard from './suppliers/index.jsx';
import Projects from './suppliers/project/project.jsx';
import MyQuotes from './suppliers/project/myQuotes.jsx';
import VendorLayout from './suppliers/commpenent/VendorLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute';
import MembreCommission from './admin/membreCommission/index.jsx';

const Fournisseurs = () => (
  <div className="min-h-screen bg-gray-100 p-8">
    <h1 className="text-3xl font-bold text-gray-900">Fournisseurs</h1>
    <p>Fournisseurs management page</p>
  </div>
);

const Offres = () => (
  <div className="min-h-screen bg-gray-100 p-8">
    <h1 className="text-3xl font-bold text-gray-900">Offres</h1>
    <p>Offres management page</p>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
       
        {/* ✅ SUPPLIER ROUTES */}
        <Route path="/supplier" element={<VendorLayout />}>
          <Route index element={<VendorDashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="quotes" element={<MyQuotes />} />
        </Route>

        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/projects" element={<ProjectsPage />} />
        <Route path="/admin/projects/:id" element={<ProjectDetailsPage />} />
        <Route path="/admin/annonce" element={<AnnoncePage />} />
        <Route path="/admin/fournisseurs" element={<Fournisseurs />} />
        <Route path="/admin/offres" element={<Offres />} />
        
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
              <p className="text-xl text-gray-600">Page not found</p>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  );
}


export default App;