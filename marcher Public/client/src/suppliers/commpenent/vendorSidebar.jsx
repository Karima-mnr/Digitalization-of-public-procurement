import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Package,
  FileText,
  Building2,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import axios from 'axios';

const VendorSidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [vendorCount, setVendorCount] = useState(0);

  const sigmaLogo = "/assets/logoUHBC.jpg";
  const fullLogo = "/assets/FullLogoUHBC.jpg";

  // Get logged-in user info from localStorage
  const userName = localStorage.getItem("name") || "Vendor Portal";
  const userRole = localStorage.getItem("role") || "vendor";

  const menuItems = [
    { 
      id: 'projects', 
      icon: <Package size={22} />, 
      label: 'Available Projects', 
      path: '/supplier/projects' 
    },
    { 
      id: 'quotes', 
      icon: <FileText size={22} />, 
      label: 'My Quotes', 
      path: '/supplier/quotes' 
    },
    {
      id: 'purchase-order',
      icon: <FileText size={22} />,
      label: 'Purchase Order',
      path: '/supplier/bon-commande',
    },
  ];

  // Fetch vendor count from backend
  useEffect(() => {
    const fetchVendorCount = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/admin/vendor-count`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setVendorCount(response.data.count);
      } catch (err) {
        console.error("Failed to fetch vendor count:", err);
      }
    };

    fetchVendorCount();
  }, []);

  return (
    <aside className={`
      bg-white border-r border-gray-200
      transition-all duration-300 ease-in-out
      flex flex-col
      fixed top-0 left-0 h-full z-50
      ${isOpen ? 'w-72' : 'w-20'}
      shadow-xl
    `}>
      {/* Logo Header */}
      <div className="px-5 py-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          {isOpen ? (
            <div className="flex justify-center w-full">
              <img 
                src={fullLogo} 
                alt="University Full Logo" 
                className="h-14 w-auto max-w-[300px] object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div class="text-center">
                      <div class="text-xl font-bold text-blue-700">UNIVERSITY</div>
                      <div class="text-sm text-gray-500">Vendor Portal</div>
                    </div>
                  `;
                }}
              />
            </div>
          ) : (
            <div className="flex justify-center w-full">
              <img 
                src={sigmaLogo} 
                alt="University Sigma Logo" 
                className="h-10 w-10 object-contain rounded-lg"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div class="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
                      <span class="text-white font-bold text-lg">Σ</span>
                    </div>
                  `;
                }}
              />
            </div>
          )}
          
          {/* Toggle Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors ml-2"
          >
            {isOpen ? 
              <ChevronLeft className="text-gray-600" size={20} /> : 
              <ChevronRight className="text-gray-600" size={20} />
            }
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {isOpen && (
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
            Vendor Menu
          </h3>
        )}
        
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.id}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `
                  flex items-center rounded-xl px-3 py-3.5
                  transition-all duration-200 group
                  ${isActive 
                    ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-500' 
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                {({ isActive }) => (
                  <>
                    <span className={`${isOpen ? 'mr-3' : 'mx-auto'}`}>
                      {item.icon}
                    </span>
                    
                    {isOpen && (
                      <>
                        <span className="font-medium text-sm">
                          {item.label}
                        </span>
                        {isActive && (
                          <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </>
                    )}
                    
                    {!isOpen && (
                      <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap">
                        {item.label}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Vendor Profile */}
      <div className="p-4 border-t border-gray-100">
        <div className={`flex items-center ${isOpen ? 'space-x-3' : 'justify-center'}`}>
          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
            <Building2 size={20} className="text-white" />
          </div>
          
          {isOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {userName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                Role: {userRole}
              </p>
              <p className="text-xs text-gray-400 truncate mt-1">
                Total Vendors: {vendorCount}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default VendorSidebar;
