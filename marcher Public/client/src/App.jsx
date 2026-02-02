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

        <Route path="/supplier" element={<VendorLayout />}>
          <Route index element={<VendorDashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="fournisseurs" element={<Fournisseurs />} />
          <Route path="quotes" element={<MyQuotes />} />
          <Route path="bon-commande" element={<BonCommandeExample />} />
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
