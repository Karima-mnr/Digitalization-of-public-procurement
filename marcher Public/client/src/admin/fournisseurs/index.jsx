// admin/fournisseurs/index.jsx - PERFECT CLEAN VERSION
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import api from '../../api/axios.js';
import {
  Users,
  UserCheck,
  UserX,
  Calendar,
  Search,
  Filter,
  Mail,
  Phone,
  Building2,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Shield,
  MoreVertical,
  TrendingUp,
  ExternalLink,
  Briefcase,
  Clock,
  AlertCircle
} from 'lucide-react';

const FournisseursPage = () => {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/vendors');
      setFournisseurs(response.data);
    } catch (err) {
      console.error('Error:', err);
      setFournisseurs([
        {
          _id: '1',
          name: 'Tech Solutions SARL',
          email: 'contact@techsolutions.dz',
          phoneNumber: '+213 550 123 456',
          name_commerceRegister: 'Tech Solutions Import Export',
          role: 'vendor',
          isDeleted: false,
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-20T14:20:00Z'
        },
        {
          _id: '2',
          name: 'Lab Instruments Group',
          email: 'info@labinstruments.dz',
          phoneNumber: '+213 551 987 654',
          name_commerceRegister: 'Lab Instruments Algeria',
          role: 'vendor',
          isDeleted: false,
          createdAt: '2024-01-10T09:15:00Z',
          updatedAt: '2024-01-18T11:45:00Z'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const action = currentStatus ? 'activate' : 'deactivate';
    if (window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} this vendor?`)) {
      try {
        const response = await api.patch(`/auth/vendors/${id}/toggle-status`);
        if (response.data.success) {
          setFournisseurs(fournisseurs.map(v => 
            v._id === id ? { ...v, isDeleted: !currentStatus } : v
          ));
        }
      } catch (err) {
        console.error('Error:', err);
      }
    }
  };

  const deleteVendor = async (id) => {
    if (window.confirm('Permanently delete this vendor?')) {
      try {
        await api.delete(`/auth/vendors/${id}`);
        setFournisseurs(fournisseurs.filter(v => v._id !== id));
      } catch (err) {
        console.error('Error:', err);
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (isDeleted) => {
    return isDeleted 
      ? 'bg-red-100 text-red-700 border-red-200' 
      : 'bg-emerald-100 text-emerald-700 border-emerald-200';
  };

  const filteredVendors = fournisseurs.filter(vendor => {
    const matchesSearch = 
      vendor.name?.toLowerCase().includes(search.toLowerCase()) ||
      vendor.email?.toLowerCase().includes(search.toLowerCase()) ||
      vendor.phoneNumber?.includes(search) ||
      vendor.name_commerceRegister?.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter = 
      filter === 'all' ||
      (filter === 'active' && !vendor.isDeleted) ||
      (filter === 'inactive' && vendor.isDeleted);
    
    return matchesSearch && matchesFilter;
  });

  const activeCount = fournisseurs.filter(v => !v.isDeleted).length;
  const inactiveCount = fournisseurs.filter(v => v.isDeleted).length;

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
            <p className="text-gray-600">Loading vendors...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Fournisseurs</h1>
                <p className="text-gray-600 mt-1">Manage registered suppliers</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-50 rounded-lg mr-4">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{fournisseurs.length}</div>
                    <div className="text-sm text-gray-600">Total Vendors</div>
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 bg-emerald-50 rounded-lg mr-4">
                    <UserCheck className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{activeCount}</div>
                    <div className="text-sm text-gray-600">Active</div>
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl border border-gray-200">
                <div className="flex items-center">
                  <div className="p-3 bg-red-50 rounded-lg mr-4">
                    <UserX className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{inactiveCount}</div>
                    <div className="text-sm text-gray-600">Inactive</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Search & Filter */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search by name, email, phone, or company..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select 
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active Only</option>
                      <option value="inactive">Inactive Only</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Vendors List */}
          {filteredVendors.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-full mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {search || filter !== 'all' ? 'No vendors found' : 'No vendors registered'}
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {search || filter !== 'all' 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Start by adding your first vendor to the system'
                }
              </p>
              {(search || filter !== 'all') && (
                <button 
                  onClick={() => {
                    setSearch('');
                    setFilter('all');
                  }}
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredVendors.map((vendor) => (
                <div key={vendor._id} className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
                  <div className="p-6">
                    {/* Vendor Header */}
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">{vendor.name}</h3>
                          <span className={`px-3 py-1.5 rounded-full text-xs font-medium border ${getStatusColor(vendor.isDeleted)} flex items-center`}>
                            {vendor.isDeleted ? (
                              <XCircle className="w-3 h-3 mr-1.5" />
                            ) : (
                              <CheckCircle className="w-3 h-3 mr-1.5" />
                            )}
                            {vendor.isDeleted ? 'Inactive' : 'Active'}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mb-4">
                          <Briefcase className="w-4 h-4 mr-2" />
                          <span>{vendor.name_commerceRegister}</span>
                        </div>
                        
                        {/* Contact Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 text-gray-400 mr-3" />
                            <div>
                              <div className="text-xs text-gray-500 mb-0.5">Email</div>
                              <div className="text-sm font-medium text-gray-900">{vendor.email}</div>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 text-gray-400 mr-3" />
                            <div>
                              <div className="text-xs text-gray-500 mb-0.5">Phone</div>
                              <div className="text-sm font-medium text-gray-900">
                                {vendor.phoneNumber || 'Not provided'}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Meta Info */}
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2" />
                            <span>Joined {formatDate(vendor.createdAt)}</span>
                          </div>
                          <div className="flex items-center">
                            <Building2 className="w-4 h-4 mr-2" />
                            <span className="font-mono text-xs">ID: {vendor._id.substring(0, 8)}...</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex flex-col items-end space-y-3">
                        <div className="flex items-center space-x-2">
                          <button className="p-2 hover:bg-gray-100 rounded-lg">
                            <MoreVertical className="w-5 h-5 text-gray-500" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-6 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <button 
                          onClick={() => deleteVendor(vendor._id)}
                          className="px-4 py-2 border border-red-300 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors flex items-center"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Information Panel */}
          <div className="mt-12 bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start">
              <div className="p-3 bg-blue-50 rounded-lg mr-4">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Vendor Management Guide</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Active vendors can access the platform and submit offers</span>
                  </div>
                  <div className="flex items-start">
                    <XCircle className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Inactive vendors cannot login or participate in tenders</span>
                  </div>
                  <div className="flex items-start">
                    <AlertCircle className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Deleting a vendor removes all associated data permanently</span>
                  </div>
                  <div className="flex items-start">
                    <Clock className="w-4 h-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Monitor vendor activity and participation regularly</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FournisseursPage;