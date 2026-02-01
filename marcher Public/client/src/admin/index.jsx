// admin/index.js - UPDATED WITH NESTED OFFERS ROUTES
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import AnnoncePage from './annonce/AnnoncePage.jsx';
import ProjectsPage from './Projects/ProjectsPage.jsx';

import OffresEnCoursPage from './Offers/en-cours';
import OffresTerminePage from './Offers/termine';
import OffresOuverturePage from './Offers/ouverture';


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
    <p>Sélectionnez une catégorie dans le menu latéral</p>
  </div>
);

const Notifications = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
    <p>Notifications page coming soon</p>
  </div>
);

const Settings = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
    <p>Settings page coming soon</p>
  </div>
);

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Main Routes */}
      <Route index element={<Dashboard />} />
      <Route path="annonce" element={<AnnoncePage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="fournisseurs" element={<Fournisseurs />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
      
<Route path="offres" element={<Offres />}>
  <Route path="en-cours" element={<OffresEnCoursPage />} />
  <Route path="termine" element={<OffresTerminePage />} />
  <Route path="ouverture" element={<OffresOuverturePage />} />
</Route>
      
      {/* Catch-all route */}
      <Route path="*" element={<Dashboard />} />
    </Routes>
  );
};

export default AdminRoutes;