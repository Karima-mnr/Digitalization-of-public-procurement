// src/technical/TechnicalRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TechnicalDashboard from './Dashborad';
import TechnicalProjectDetails from './Technicalprojectdetails';

const TechnicalRoutes = () => (
  <Routes>
    <Route index element={<TechnicalDashboard />} />
    <Route path="projects/:id" element={<TechnicalProjectDetails />} />
    {/* Catch-all inside /technical */}
    <Route path="*" element={<Navigate to="/technical" replace />} />
  </Routes>
);

export default TechnicalRoutes;