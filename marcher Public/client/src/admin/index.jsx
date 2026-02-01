import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import AnnoncePage from './annonce/AnnoncePage.jsx';
import ProjectsPage from './Projects/ProjectsPage.jsx';
import ProjectDetailsPage from './Projects/ProjectDetailsPage.jsx';
import OffersEnCoursPage from './Offers/en-cours/OffresEnCoursPage.jsx'; 
import OffersTerminePage from './Offers/termine/index.jsx'; 

const Fournisseurs = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">Fournisseurs</h1>
    <p>Fournisseurs page coming soon</p>
  </div>
);

const Offers = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold text-gray-900">Offers</h1>
    <p>Select a category from the sidebar menu</p>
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

console.log('AdminRoutes loading...');
console.log('Current path:', window.location.pathname);

const AdminRoutes = () => {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="annonce" element={<AnnoncePage />} />
      <Route path="projects" element={<ProjectsPage />} />
       <Route path="projects/:id" element={<ProjectDetailsPage />} />
      <Route path="fournisseurs" element={<Fournisseurs />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
      
      <Route path="Offers">
        <Route index element={<Offers />} />
        <Route path="en-cours" element={<OffersEnCoursPage />} />
        <Route path="termine" element={<OffersTerminePage />} />
      </Route>
      
      <Route path="*" element={<Dashboard />} />
    </Routes>
    
  );
};

export default AdminRoutes;