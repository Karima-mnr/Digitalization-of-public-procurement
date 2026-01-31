// src/App.jsx - SIMPLE DIRECT IMPORTS
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import Dashboard directly
import Dashboard from './admin/Dashboard.jsx';

// Import ProjectsPage directly
import ProjectsPage from './admin/Projects/ProjectsPage.jsx';

// Import AnnoncePage directly
import AnnoncePage from './admin/Annonce/AnnoncePage.jsx';

// Simple placeholder components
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
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/projects" element={<ProjectsPage />} />
        <Route path="/admin/annonce" element={<AnnoncePage />} />
        <Route path="/admin/fournisseurs" element={<Fournisseurs />} />
        <Route path="/admin/offres" element={<Offres />} />
        
        {/* 404 Page */}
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