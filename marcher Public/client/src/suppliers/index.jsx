import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import VendorLayout from './commpenent/VendorLayout';
import Projects from './project/project';
import MyQuotes from './project/myQuotes';

const VendorRouter = () => {
  return (
    <Routes>
        <Route index element={<VendorLayout />} /> 
        <Route path="projects" element={<Projects />} />
        <Route path="quotes" element={<MyQuotes />} />
     
    </Routes>
   
  );
};

export default VendorRouter;