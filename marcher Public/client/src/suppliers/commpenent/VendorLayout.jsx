import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import VendorSidebar from './vendorSidebar';

const VendorLayout = ({children}) => {

  return (
    <div className="min-h-screen bflex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30g-gray-50">
      <VendorSidebar />
      
      {/* Main Content */}
      <main className="flex-1 lg:ml-80 ml-20 transition-all duration-300 overflow-x-hidden">
        <div className="p-5 md:p-7 lg:p-9 scale-100">
          <div className="max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
      
      
    </div>
  );
};

export default VendorLayout;