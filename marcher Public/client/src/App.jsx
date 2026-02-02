import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProjectDetailsPage from './admin/Projects/ProjectDetailsPage';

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
import BonCommandeExample from './suppliers/commpenent/BonCommandeExample.jsx';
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
  console.log('App is loading...');
  
  return (
    <Router>
      <Routes>
       
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
       
        {/* ✅ SUPPLIER ROUTES */}
        <Route
          path="/supplier"
          element={
            <ProtectedRoute allowedRoles={["vendor"]}>
              <VendorLayout />
            </ProtectedRoute>
          }
        >
          <Route path="projects" element={<Projects />} />
          <Route path="quotes" element={<MyQuotes />} />
          <Route path="bon-commande" element={<BonCommandeExample />} />
        </Route>

        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/projects" element={<ProtectedRoute allowedRoles={["admin"]}><ProjectsPage /></ProtectedRoute>} />
        <Route path="/admin/projects/:id" element={<ProtectedRoute allowedRoles={["admin"]}><ProjectDetailsPage /></ProtectedRoute>} />
        <Route path="/admin/annonce" element={<ProtectedRoute allowedRoles={["admin"]}><AnnoncePage /></ProtectedRoute>} />
        <Route path="/admin/fournisseurs" element={<ProtectedRoute allowedRoles={["admin"]}><Fournisseurs /></ProtectedRoute>} />
        <Route path="/admin/offres" element={<ProtectedRoute allowedRoles={["admin"]}><Offres /></ProtectedRoute>} />
        <Route path="/admin/membre-commission" element={<ProtectedRoute allowedRoles={["admin"]}><MembreCommission /></ProtectedRoute>} />
        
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