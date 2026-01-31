import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import AnnoncePage from './annonce/AnnoncePage.jsx';
import ProjectsPage from './Projects/ProjectsPage.jsx'; // Add this import

// Create placeholder components for others
const Fournisseurs = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">Fournisseurs</h1>
    <p>Fournisseurs page coming soon</p>
  </div>
);

const Offres = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">Offres</h1>
    <p>Offres page coming soon</p>
  </div>
);

const AdminRoutes = () => {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="annonce" element={<AnnoncePage />} />
      <Route path="projects" element={<ProjectsPage />} /> {/* Add this route */}
      <Route path="fournisseurs" element={<Fournisseurs />} />
      <Route path="offres" element={<Offres />} />
    </Routes>
  );
};

export default AdminRoutes;