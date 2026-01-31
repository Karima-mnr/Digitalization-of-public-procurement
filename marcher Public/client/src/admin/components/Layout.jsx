// admin/components/Layout.jsx
import React from 'react';
import SideBar from './SideBar.jsx';

const Layout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
      <SideBar />
      <main className="flex-1 lg:ml-80 ml-20 transition-all duration-300 overflow-x-hidden">
        <div className="p-5 md:p-7 lg:p-9 scale-100">
          <div className="max-w-[1400px] mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;