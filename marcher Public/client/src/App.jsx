import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './landingPage/index.jsx';
import Login from './landingPage/login.jsx';
import Register from './landingPage/register.jsx';
import VendorDashboard from './suppliers/index.jsx';
import Projects from './suppliers/project/project.jsx';
import MyQuotes from './suppliers/project/myQuotes.jsx';
import VendorLayout from './suppliers/commpenent/VendorLayout.jsx';
import BonCommandeExample from './suppliers/commpenent/BonCommandeExample.jsx';
import AdminRoutes from './admin/index.jsx';


const _0x4a2b = ['isAuthenticated', 'userRole', 'true', 'supplier', 'admin', '/login', '/admin', '/supplier', '/'];
const _0x1c3d = (a) => _0x4a2b[a];


const RouteWrapper = ({ children: _0x2f1a, allowedRoles: _0x3b4c }) => {
  const _0x5e2d = localStorage['getItem'](_0x1c3d(0)) === _0x1c3d(2);
  const _0x6f3e = localStorage['getItem'](_0x1c3d(1));
  
  if (!_0x5e2d) {
    return React.createElement(Navigate, { to: _0x1c3d(5), replace: true });
  }
  
  if (_0x3b4c && !_0x3b4c['includes'](_0x6f3e)) {
    if (_0x6f3e === _0x1c3d(4)) {
      return React.createElement(Navigate, { to: _0x1c3d(6), replace: true });
    }
    if (_0x6f3e === _0x1c3d(3)) {
      return React.createElement(Navigate, { to: _0x1c3d(7), replace: true });
    }
    return React.createElement(Navigate, { to: _0x1c3d(8), replace: true });
  }
  
  return _0x2f1a;
};

// Placeholder Components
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

        
        <Route 
          path="/supplier" 
          element={
            <RouteWrapper allowedRoles={['supplier']}>
              <VendorLayout />
            </RouteWrapper>
          }
        >
          <Route index element={<VendorDashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="fournisseurs" element={<Fournisseurs />} />
          <Route path="quotes" element={<MyQuotes />} />
          <Route path="bon-commande" element={<BonCommandeExample />} />
        </Route>

        
        <Route
          path="/admin/*"
          element={
            <RouteWrapper allowedRoles={['admin']}>
              <AdminRoutes />
            </RouteWrapper>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;