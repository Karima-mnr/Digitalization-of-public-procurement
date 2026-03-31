import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Public صفحات
import LandingPage from './landingPage/index.jsx';
import Login from './landingPage/login.jsx';
import Register from './landingPage/register.jsx';

// Supplier صفحات
import VendorDashboard from './suppliers/index.jsx';
import Projects from './suppliers/project/project.jsx';
import MyQuotes from './suppliers/project/myQuotes.jsx';
import VendorLayout from './suppliers/commpenent/VendorLayout.jsx';
import BonCommandeExample from './suppliers/commpenent/BonCommandeExample.jsx';

// Admin صفحات
import AdminRoutes from './admin/index.jsx';

import TechnicalRoutes from './TechnicalOffice/index.jsx';

// Simple page
const Fournisseurs = () => (
  <div className="min-h-screen bg-gray-100 p-8">
    <h1 className="text-3xl font-bold text-gray-900">Fournisseurs</h1>
    <p>Fournisseurs management page</p>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>

        {/* 🌐 PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* 🟢 SUPPLIER ROUTES (NO PROTECTION) */}
        <Route path="/supplier" element={<VendorLayout />}>
          <Route index element={<VendorDashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="fournisseurs" element={<Fournisseurs />} />
          <Route path="quotes" element={<MyQuotes />} />
          <Route path="bon-commande" element={<BonCommandeExample />} />
        </Route>

        {/* 🔵 ADMIN ROUTES (NO PROTECTION) */}
        <Route path="/admin/*" element={<AdminRoutes />} />

           {/* 🟡 TECHNICAL ROUTES */}
           <Route path="/technical/*" element={<TechnicalRoutes />} />

        {/* 🔁 CATCH ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Router>
  );
}

export default App;