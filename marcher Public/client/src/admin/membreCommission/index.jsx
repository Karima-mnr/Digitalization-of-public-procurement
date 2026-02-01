import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Layout from '../components/Layout.jsx';
import { Search, UserPlus, Trash2, Edit2, X, Check, Mail, Phone, Award, Hash, Users, Send, ChevronDown, ChevronUp } from 'lucide-react';

export default function MembreCommission() {
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', grade: '', memberId: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [emailForm, setEmailForm] = useState({ subject: '', message: '', fromName: '' });
  const [emailSending, setEmailSending] = useState(false);
  const [emailResults, setEmailResults] = useState(null);
  const [showEmailForm, setShowEmailForm] = useState(false);

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    const filtered = members.filter(m =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.memberId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.grade?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredMembers(filtered);
  }, [searchTerm, members]);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/members');
      setMembers(res.data);
      setFilteredMembers(res.data);
    } catch (err) {
      showMessage('Failed to load members', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingId) {
        await api.put(`/members/${editingId}`, form);
        showMessage('Member updated successfully', 'success');
        setEditingId(null);
      } else {
        await api.post('/members', form);
        showMessage('Member added successfully', 'success');
      }
      
      setForm({ name: '', email: '', phone: '', grade: '', memberId: '' });
      setShowForm(false);
      fetchMembers();
    } catch (err) {
      console.error(err);
      showMessage(err.response?.data?.error || 'Operation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (member) => {
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone || '',
      grade: member.grade || '',
      memberId: member.memberId
    });
    setEditingId(member._id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setForm({ name: '', email: '', phone: '', grade: '', memberId: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this member?')) return;
    
    try {
      await api.delete(`/members/${id}`);
      showMessage('Member deleted successfully', 'success');
      fetchMembers();
    } catch (err) {
      showMessage('Failed to delete member', 'error');
      console.error(err);
    }
  };

  const handleSendEmail = async () => {
    if (!emailForm.subject || !emailForm.message) {
      showMessage('Subject and message are required', 'error');
      return;
    }
    
    setEmailSending(true);
    try {
      const res = await api.post('/members/send-email', emailForm);
      showMessage('Emails processed successfully!', 'success');
      console.log('Email send results:', res.data.results);
      setEmailResults(res.data.results || null);
    } catch (err) {
      console.error('Email send failed', err);
      setEmailResults([{ email: 'unknown', success: false, error: err.response?.data || err.message }]);
      showMessage(err.response?.data?.error || 'Failed to send emails', 'error');
    } finally {
      setEmailSending(false);
    }
  };

  const handleResetEmailForm = () => {
    setEmailForm({ subject: '', message: '', fromName: '' });
    setEmailResults(null);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-blue-600 rounded-lg shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Commission Members</h1>
                <p className="text-slate-600 mt-1">Manage your commission team</p>
              </div>
            </div>
          </div>

          {/* Alert Messages */}
          {message.text && (
            <div className={`mb-6 p-4 rounded-lg shadow-md flex items-center gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 border-l-4 border-green-500 text-green-800' 
                : 'bg-red-50 border-l-4 border-red-500 text-red-800'
            }`}>
              {message.type === 'success' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
              <span className="font-medium">{message.text}</span>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Total Members</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{members.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Active Today</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">{filteredMembers.length}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Unique Grades</p>
                  <p className="text-3xl font-bold text-slate-800 mt-1">
                    {new Set(members.map(m => m.grade).filter(Boolean)).size}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Award className="w-8 h-8 text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Search and Action Buttons */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative flex-1 w-full md:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, email, ID, or grade..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <button
                  onClick={() => {
                    setShowForm(!showForm);
                    if (showEmailForm) setShowEmailForm(false);
                  }}
                  className="flex-1 md:flex-none flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg font-medium justify-center"
                >
                  <UserPlus className="w-5 h-5" />
                  {showForm ? 'Cancel' : 'Add Member'}
                </button>
                <button
                  onClick={() => {
                    setShowEmailForm(!showEmailForm);
                    if (showForm) setShowForm(false);
                  }}
                  className="flex-1 md:flex-none flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg font-medium justify-center"
                  data-testid="email-all-open"
                >
                  <Send className="w-5 h-5" />
                  {showEmailForm ? 'Close Email' : 'Email All'}
                  {showEmailForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Add/Edit Member Form */}
          {showForm && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border-2 border-blue-200">
              <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <UserPlus className="w-6 h-6 text-blue-600" />
                {editingId ? 'Edit Member' : 'Add New Member'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      required
                      className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Member ID <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        name="memberId"
                        value={form.memberId}
                        onChange={handleChange}
                        placeholder="M-12345"
                        required
                        className="w-full pl-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        type="email"
                        placeholder="john@example.com"
                        required
                        className="w-full pl-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+1 234 567 8900"
                        className="w-full pl-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Grade / Position
                    </label>
                    <div className="relative">
                      <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        name="grade"
                        value={form.grade}
                        onChange={handleChange}
                        placeholder="e.g., Senior Member, Junior Member"
                        className="w-full pl-10 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Check className="w-5 h-5" />
                    {loading ? 'Saving...' : editingId ? 'Update Member' : 'Add Member'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Email All Members Form */}
          {showEmailForm && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border-2 border-green-200">
              <div className="flex items-center gap-2 mb-4">
                <Send className="w-6 h-6 text-green-600" />
                <h2 className="text-xl font-semibold text-slate-800">Email All Members</h2>
                <span className="ml-auto text-sm text-slate-600">
                  Sending to {members.length} {members.length === 1 ? 'member' : 'members'}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    From Name (Optional)
                  </label>
                  <input
                    placeholder="Your name or organization"
                    value={emailForm.fromName}
                    onChange={(e) => setEmailForm({ ...emailForm, fromName: e.target.value })}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    placeholder="Email subject line"
                    value={emailForm.subject}
                    onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    placeholder="Write your message here..."
                    value={emailForm.message}
                    onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                    rows={8}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSendEmail}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md hover:shadow-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={emailSending}
                  >
                    <Send className="w-5 h-5" />
                    {emailSending ? 'Sending...' : 'Send to All Members'}
                  </button>
                  <button 
                    onClick={handleResetEmailForm} 
                    className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
                    disabled={emailSending}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Email Results */}
          {emailResults && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border-2 border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Email Send Results</h3>
                <button 
                  onClick={() => setEmailResults(null)}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-auto">
                {emailResults.map((r, idx) => (
                  <div key={idx} className={`p-4 rounded-lg border-l-4 ${
                    r.success ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'
                  }`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-slate-800">{r.email || r.to || 'Unknown recipient'}</div>
                        {!r.success && r.error && (
                          <div className="text-sm text-red-600 mt-1">
                            {typeof r.error === 'string' ? r.error : JSON.stringify(r.error)}
                          </div>
                        )}
                        {r.info && (
                          <div className="text-sm text-slate-600 mt-1">{JSON.stringify(r.info)}</div>
                        )}
                      </div>
                      <div className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${
                        r.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {r.success ? '✓ Sent' : '✗ Failed'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Members List */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-600" />
                Members List
                <span className="ml-auto text-sm font-normal text-slate-600">
                  {filteredMembers.length} {filteredMembers.length === 1 ? 'member' : 'members'}
                </span>
              </h2>
            </div>

            {loading && members.length === 0 ? (
              <div className="p-12 text-center">
                <div className="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-600">Loading members...</p>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="p-12 text-center">
                <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 text-lg font-medium">No members found</p>
                <p className="text-slate-500 mt-2">
                  {searchTerm ? 'Try adjusting your search criteria' : 'Add your first member to get started'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredMembers.map((member) => (
                  <div
                    key={member._id}
                    className="p-6 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-800">{member.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <Hash className="w-4 h-4" />
                              <span className="font-mono">{member.memberId}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="ml-15 space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <a href={`mailto:${member.email}`} className="hover:text-blue-600 transition-colors">
                              {member.email}
                            </a>
                          </div>
                          
                          {member.phone && (
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <Phone className="w-4 h-4 text-slate-400" />
                              <a href={`tel:${member.phone}`} className="hover:text-blue-600 transition-colors">
                                {member.phone}
                              </a>
                            </div>
                          )}
                          
                          {member.grade && (
                            <div className="flex items-center gap-2 text-sm">
                              <Award className="w-4 h-4 text-slate-400" />
                              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                {member.grade}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 md:flex-col lg:flex-row">
                        <button
                          onClick={() => handleEdit(member)}
                          className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                        >
                          <Edit2 className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(member._id)}
                          className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}