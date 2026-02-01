// admin/components/SideBar.jsx - UPDATED WITH SUBMENU
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard,
  Briefcase,
  FileText,
  Users,
  ChevronLeft,
  ChevronRight,
  Bell,
  Settings,
  LogOut,
  PlusCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock,
  Eye,
  ListTodo
} from 'lucide-react';

const SideBar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedMenu, setExpandedMenu] = useState(null);

  // Logo paths
  const sigmaLogo = "/assets/logoUHBC.jpg";
  const fullLogo = "/assets/FullLogoUHBC.jpg";

  const toggleSubmenu = (menuId) => {
    setExpandedMenu(expandedMenu === menuId ? null : menuId);
  };

  const mainMenuItems = [
    { 
      id: 'dashboard', 
      icon: <LayoutDashboard size={22} />, 
      label: 'Dashboard', 
      path: '/admin' 
    },
    { 
      id: 'projects', 
      icon: <Briefcase size={22} />, 
      label: 'Projects', 
      path: '/admin/projects' 
    },
    { 
      id: 'Membre Commission', 
      icon: <PlusCircle size={22} />, 
      label: 'Membre Commission', 
      path: '/admin/membre-commission' 
    },
    { 
      id: 'fournisseurs', 
      icon: <Users size={22} />, 
      label: 'Fournisseurs', 
      path: '/admin/fournisseurs' 
    },
  ];

  // Offres with submenu
  const offresMenu = {
    id: 'offres',
    icon: <FileText size={22} />,
    label: 'Offres',
    path: '/admin/offres',
    subItems: [
      { 
        id: 'offres-en-cours', 
        icon: <Clock size={18} />, 
        label: 'Offres en cours', 
        path: '/admin/offres/en-cours' 
      },
      { 
        id: 'offres-termine', 
        icon: <CheckCircle size={18} />, 
        label: 'Offres Terminé', 
        path: '/admin/offres/termine' 
      },
      { 
        id: 'offres-ouverture', 
        icon: <Eye size={18} />, 
        label: 'Offre Ouverture', 
        path: '/admin/offres/ouverture' 
      },
    ]
  };

  const secondaryItems = [
    { 
      id: 'notifications', 
      icon: <Bell size={22} />, 
      label: 'Notifications', 
      path: '/admin/notifications' 
    },
    { 
      id: 'settings', 
      icon: <Settings size={22} />, 
      label: 'Settings', 
      path: '/admin/settings' 
    },
  ];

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
            // Expanded - Show full logo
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
                      <div class="text-sm text-gray-500">Procurement System</div>
                    </div>
                  `;
                }}
              />
            </div>
          ) : (
            // Collapsed - Show sigma logo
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
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <div className="mb-6">
          {isOpen && (
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
              Main Menu
            </h3>
          )}
          <ul className="space-y-1">
            {/* Main Menu Items */}
            {mainMenuItems.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  end={item.path === '/admin'}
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
                      
                      {/* Tooltip for collapsed state */}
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

            {/* Offres Menu with Submenu */}
            <li className="relative">
              <button
                onClick={() => toggleSubmenu('offres')}
                className={`
                  w-full flex items-center rounded-xl px-3 py-3.5
                  transition-all duration-200 group
                  text-gray-700 hover:bg-gray-50 hover:text-gray-900
                `}
              >
                <span className={`${isOpen ? 'mr-3' : 'mx-auto'}`}>
                  {offresMenu.icon}
                </span>
                
                {isOpen && (
                  <>
                    <span className="font-medium text-sm flex-1 text-left">
                      {offresMenu.label}
                    </span>
                    {expandedMenu === 'offres' ? (
                      <ChevronUp size={16} className="text-gray-500" />
                    ) : (
                      <ChevronDown size={16} className="text-gray-500" />
                    )}
                  </>
                )}
                
                {/* Tooltip for collapsed state */}
                {!isOpen && (
                  <>
                    <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap">
                      {offresMenu.label}
                    </div>
                    
                    {/* Show dot when submenu is expanded in collapsed mode */}
                    {expandedMenu === 'offres' && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </>
                )}
              </button>

              {/* Submenu Items - Only show when expanded and sidebar is open */}
              {isOpen && expandedMenu === 'offres' && (
                <div className="mt-1 ml-8 pl-2 border-l border-gray-200">
                  <ul className="space-y-1 py-2">
                    {offresMenu.subItems.map((subItem) => (
                      <li key={subItem.id}>
                        <NavLink
                          to={subItem.path}
                          end
                          className={({ isActive }) => `
                            flex items-center rounded-lg px-3 py-2.5
                            transition-all duration-200 text-sm group
                            ${isActive 
                              ? 'bg-blue-50 text-blue-600' 
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }
                          `}
                        >
                          {({ isActive }) => (
                            <>
                              <span className="mr-3 opacity-70">
                                {subItem.icon}
                              </span>
                              <span className="font-medium">
                                {subItem.label}
                              </span>
                              {isActive && (
                                <div className="ml-auto w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                              )}
                            </>
                          )}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Submenu for collapsed sidebar (as flyout) */}
              {!isOpen && expandedMenu === 'offres' && (
                <div className="absolute left-full top-0 ml-1 bg-white rounded-lg shadow-xl border border-gray-200 py-2 min-w-[200px]">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Offres
                    </div>
                  </div>
                  <ul className="py-1">
                    {offresMenu.subItems.map((subItem) => (
                      <li key={subItem.id}>
                        <NavLink
                          to={subItem.path}
                          end
                          className={({ isActive }) => `
                            flex items-center px-4 py-2.5
                            transition-all duration-200 text-sm
                            ${isActive 
                              ? 'bg-blue-50 text-blue-600' 
                              : 'text-gray-700 hover:bg-gray-50'
                            }
                          `}
                        >
                          <span className="mr-3">
                            {subItem.icon}
                          </span>
                          <span className="font-medium">
                            {subItem.label}
                          </span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          </ul>
        </div>

        {/* Secondary Navigation */}
        <div>
          {isOpen && (
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
              Account
            </h3>
          )}
          <ul className="space-y-1">
            {secondaryItems.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center rounded-xl px-3 py-3.5
                    transition-all duration-200 group
                    ${isActive 
                      ? 'bg-gray-100 text-gray-900' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <span className={`${isOpen ? 'mr-3' : 'mx-auto'}`}>
                    {item.icon}
                  </span>
                  {isOpen && (
                    <span className="font-medium text-sm">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-100">
        <div className={`flex items-center ${isOpen ? 'space-x-3' : 'justify-center'}`}>
          <div className="h-10 w-10 rounded-full bg-blue-800 flex items-center justify-center">
            <span className="text-white font-semibold">A</span>
          </div>
          
          {isOpen && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  Admin User
                </p>
                <p className="text-xs text-gray-500 truncate">
                  University Admin
                </p>
              </div>
              <button className="p-1.5 rounded-lg hover:bg-gray-100">
                <LogOut size={18} className="text-gray-500" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
};

export default SideBar;