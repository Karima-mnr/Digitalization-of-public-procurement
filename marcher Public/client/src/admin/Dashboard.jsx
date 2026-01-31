// admin/Dashboard.jsx - FIXED VERSION
import React from 'react';
import Layout from './components/Layout.jsx';
import { 
  BarChart3, 
  Users, 
  FileText, 
  Package, 
  TrendingUp, 
  CheckCircle,
  PlusCircle // ← ADD THIS IMPORT
} from 'lucide-react';

const Dashboard = () => {
  const stats = [
    { title: 'Total Projects', value: '12', icon: <Package />, color: 'from-blue-500 to-blue-600', change: '+2' },
    { title: 'Active Annonces', value: '5', icon: <FileText />, color: 'from-green-500 to-green-600', change: '+1' },
    { title: 'Fournisseurs', value: '48', icon: <Users />, color: 'from-purple-500 to-purple-600', change: '+8' },
    { title: 'Pending Offres', value: '23', icon: <BarChart3 />, color: 'from-amber-500 to-amber-600', change: '-3' },
  ];

  const recentActivities = [
    { id: 1, title: 'New Project Created', description: 'Computer Lab Equipment', time: '10 min ago', status: 'active' },
    { id: 2, title: 'Offer Received', description: 'Lot 1 - 10 PCs', time: '1 hour ago', status: 'completed' },
    { id: 3, title: 'Supplier Registered', description: 'Tech Solutions Inc.', time: '2 hours ago', status: 'pending' },
    { id: 4, title: 'Annonce Published', description: 'Lab Furniture', time: '5 hours ago', status: 'active' },
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
              University Procurement Dashboard
            </h1>
            <p className="text-gray-600 mt-3 text-lg">
              Welcome to the professional procurement management system
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="px-4 py-2 bg-blue-50 text-blue-700 font-medium rounded-full text-sm">
              Last updated: Today
            </span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7 mb-10">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-lg p-7 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="text-gray-500 text-sm font-medium tracking-wide">
                {stat.title}
              </div>
              <div className={`bg-gradient-to-br ${stat.color} p-3 rounded-xl`}>
                <div className="text-white">
                  {React.cloneElement(stat.icon, { size: 22 })}
                </div>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="flex items-center mt-2">
                  <TrendingUp className="text-green-500 mr-1" size={16} />
                  <span className="text-green-600 text-sm font-medium">{stat.change} this week</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
            <button className="text-blue-600 font-medium hover:text-blue-800">
              View all →
            </button>
          </div>
          <div className="space-y-6">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start p-4 rounded-xl hover:bg-gray-50 transition-colors group">
                <div className="mr-4 mt-1">
                  <div className={`p-2 rounded-lg ${
                    activity.status === 'active' ? 'bg-blue-100 text-blue-600' :
                    activity.status === 'completed' ? 'bg-green-100 text-green-600' :
                    'bg-amber-100 text-amber-600'
                  }`}>
                    <CheckCircle size={18} />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                    <span className="text-sm text-gray-500">{activity.time}</span>
                  </div>
                  <p className="text-gray-600 mt-1">{activity.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Quick Actions</h2>
          <div className="space-y-5">
            <button className="w-full flex items-center justify-center p-5 border-2 border-dashed border-blue-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 group">
              <div className="flex items-center">
                <PlusCircle className="text-blue-600 mr-3" size={24} />
                <div className="text-left">
                  <div className="text-blue-600 font-semibold text-lg">Create Annonce</div>
                  <div className="text-sm text-gray-500">New procurement announcement</div>
                </div>
              </div>
            </button>
            
            <button className="w-full flex items-center justify-center p-5 border-2 border-dashed border-green-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all duration-300 group">
              <div className="flex items-center">
                <FileText className="text-green-600 mr-3" size={24} />
                <div className="text-left">
                  <div className="text-green-600 font-semibold text-lg">Review Offers</div>
                  <div className="text-sm text-gray-500">Evaluate supplier proposals</div>
                </div>
              </div>
            </button>
            
            <button className="w-full flex items-center justify-center p-5 border-2 border-dashed border-purple-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all duration-300 group">
              <div className="flex items-center">
                <Users className="text-purple-600 mr-3" size={24} />
                <div className="text-left">
                  <div className="text-purple-600 font-semibold text-lg">Manage Suppliers</div>
                  <div className="text-sm text-gray-500">Fournisseurs management</div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-8 border border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-blue-900 mb-2">System Status</h2>
            <p className="text-blue-700">All systems operational</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2 animate-pulse"></div>
              <span className="text-green-700 font-medium">Online</span>
            </div>
            <div className="text-blue-900 font-bold text-lg">99.9% Uptime</div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;