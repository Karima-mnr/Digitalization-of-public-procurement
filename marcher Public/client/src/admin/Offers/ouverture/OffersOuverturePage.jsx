import React, { useEffect, useState } from 'react';
import api from '../../../api/axios.js';
import Layout from '../../components/Layout.jsx';

import { 
  Users, 
  Award, 
  Calculator, 
  TrendingDown, 
  CheckCircle, 
  Package, 
  DollarSign,
  Calendar,
  Shield,
  Eye,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  FileText,
  Download,
  Mail
} from 'lucide-react';

// دالة لتحويل الأرقام إلى كلمات بالعربية
const numberToArabicWords = (num) => {
  if (num === 0) return 'صفر';

  const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثماانمائة', 'تسعمائة'];
  const teens = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];

  const convertLessThanThousand = (n) => {
    if (n === 0) return '';
    let result = '';
    const hundredsDigit = Math.floor(n / 100);
    if (hundredsDigit > 0) {
      result += hundreds[hundredsDigit];
      n %= 100;
      if (n > 0) result += ' و';
    }
    if (n >= 10 && n < 20) {
      result += teens[n - 10];
    } else {
      const tensDigit = Math.floor(n / 10);
      const onesDigit = n % 10;
      if (tensDigit > 0) {
        result += tens[tensDigit];
        if (onesDigit > 0) result += ' و';
      }
      if (onesDigit > 0) {
        result += ones[onesDigit];
      }
    }
    return result;
  };

  const convertThousands = (n) => {
    const thousands = Math.floor(n / 1000);
    const remainder = n % 1000;
    let result = '';
    if (thousands > 0) {
      if (thousands === 1) result = 'ألف';
      else if (thousands === 2) result = 'ألفان';
      else if (thousands >= 3 && thousands <= 10) result = convertLessThanThousand(thousands) + ' آلاف';
      else if (thousands >= 11 && thousands <= 99) result = convertLessThanThousand(thousands) + ' ألفا';
      else result = convertLessThanThousand(thousands) + ' ألف';
      if (remainder > 0) result += ' و' + convertLessThanThousand(remainder);
    } else {
      result = convertLessThanThousand(remainder);
    }
    return result;
  };

  const convertMillions = (n) => {
    const millions = Math.floor(n / 1000000);
    const remainder = n % 1000000;
    let result = '';
    if (millions > 0) {
      if (millions === 1) result = 'مليون';
      else if (millions === 2) result = 'مليونان';
      else if (millions >= 3 && millions <= 10) result = convertLessThanThousand(millions) + ' ملايين';
      else result = convertLessThanThousand(millions) + ' مليون';
      if (remainder > 0) result += ' و' + convertThousands(remainder);
    } else {
      result = convertThousands(remainder);
    }
    return result;
  };

  const integerPart = Math.floor(num);
  let words = convertMillions(integerPart);
  const decimalPart = Math.round((num - integerPart) * 100);
  if (decimalPart > 0) {
    words += ' دينار جزائري و' + convertLessThanThousand(decimalPart) + ' سنتيم';
  } else {
    words += ' دينار جزائري';
  }
  return words;
};

const OffersOuverturePage = () => {
  const [quotes, setQuotes] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState('');
  const [loading, setLoading] = useState(false);
  const [best, setBest] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLot, setFilterLot] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [qRes, mRes] = await Promise.all([
        api.get('/vendor/quotes'),
        api.get('/members')
      ]);
      const qData = Array.isArray(qRes.data) ? qRes.data : (qRes.data.data || qRes.data.quotes || []);
      setQuotes(qData);
      setMembers(Array.isArray(mRes.data) ? mRes.data : (mRes.data.data || []));
    } catch (err) {
      console.error('Failed to load offers or members', err);
    } finally {
      setLoading(false);
    }
  };

  const computeTotalWithTax = (q) => {
    const base = q.items?.reduce((s, it) => s + ((parseFloat(it.vendorPrice)||0) * (parseFloat(it.quantity)||0)), 0) || 0;
    const pct = q.tvaPercent ? parseFloat(q.tvaPercent) : 0;
    const tva = q.tvaAmount !== undefined && q.tvaAmount !== null ? parseFloat(q.tvaAmount) : (base * pct/100);
    return base + tva;
  };

  const evaluateBest = () => {
    if (!quotes || quotes.length === 0) return;
    let bestQuote = null;
    let bestValue = Infinity;
    for (const q of quotes) {
      const total = computeTotalWithTax(q);
      if (total < bestValue) {
        bestValue = total;
        bestQuote = q;
      }
    }
    setBest({ quote: bestQuote, value: bestValue });
  };

  const toggleRow = (quoteId) => {
    setExpandedRows(prev => ({
      ...prev,
      [quoteId]: !prev[quoteId]
    }));
  };

  // Get unique lots for filter
  const uniqueLots = [...new Set(quotes.map(q => q.lotName || q.lotId).filter(Boolean))];

  // Filter quotes
  const filteredQuotes = quotes.filter(q => {
    const matchesSearch = 
      (q.vendorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (q.vendorEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (q.vendorId || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLot = !filterLot || q.lotName === filterLot || q.lotId === filterLot;
    
    return matchesSearch && matchesLot;
  });

  return (
    
<Layout>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-600 rounded-lg shadow-lg">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Offers Opening Session</h1>
              <p className="text-gray-600 mt-1">Review vendor submissions and evaluate the best offer</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Offers</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{quotes.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Commission Members</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{members.length}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Unique Lots</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{uniqueLots.length}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Best Offer</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {best ? `${best.value.toFixed(0)} DZD` : 'Not selected'}
                </p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <TrendingDown className="w-8 h-8 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by vendor name, email, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Lot Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterLot}
                onChange={(e) => setFilterLot(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
              >
                <option value="">All Lots</option>
                {uniqueLots.map(lot => (
                  <option key={lot} value={lot}>{lot}</option>
                ))}
              </select>
            </div>

            {/* Member Selector */}
            <div className="relative">
              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
              >
                <option value="">Select Commission Member</option>
                {members.map(m => (
                  <option key={m._id} value={m._id}>{m.name} — {m.email}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mt-4">
            <button
              onClick={evaluateBest}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md font-medium"
            >
              <Calculator size={20} />
              Evaluate Best Vendor
            </button>
            <button
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md font-medium"
            >
              <Download size={20} />
              Export Report
            </button>
            <button
              className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-md font-medium"
            >
              <Mail size={20} />
              Notify Members
            </button>
          </div>
        </div>

        {/* Best Offer Banner */}
        {best && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-6 border-2 border-green-200 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Best Vendor Selected</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Vendor Information:</p>
                    <p className="font-bold text-gray-900">{best.quote.vendorName || 'N/A'}</p>
                    <p className="text-sm text-gray-600">{best.quote.vendorEmail}</p>
                    <p className="text-xs text-gray-500">ID: {best.quote.vendorId || best.quote._id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Amount:</p>
                    <p className="text-2xl font-bold text-green-700">{best.value.toLocaleString('fr-FR')} DZD</p>
                    <p className="text-xs text-green-600 mt-1" style={{ direction: 'rtl', textAlign: 'right' }}>
                      {numberToArabicWords(best.value)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Offers Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
            <h2 className="text-2xl font-bold text-white">Vendor Offers Comparison</h2>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
                  <p className="text-gray-600">Loading offers...</p>
                </div>
              </div>
            ) : filteredQuotes.length === 0 ? (
              <div className="text-center py-16">
                <Package size={64} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No Offers Found</h3>
                <p className="text-gray-500">
                  {searchTerm || filterLot ? 'Try adjusting your filters' : 'No vendor offers available yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredQuotes.map((quote, idx) => {
                  const total = computeTotalWithTax(quote);
                  const subtotal = quote.items?.reduce((s, it) => s + ((parseFloat(it.vendorPrice)||0) * (parseFloat(it.quantity)||0)), 0) || 0;
                  const isBest = best?.quote?._id === quote._id;
                  const isExpanded = expandedRows[quote._id];

                  return (
                    <div
                      key={quote._id}
                      className={`border-2 rounded-xl overflow-hidden transition-all ${
                        isBest 
                          ? 'border-green-500 bg-green-50 shadow-lg' 
                          : 'border-gray-200 bg-white hover:border-blue-300 shadow-md'
                      }`}
                    >
                      {/* Quote Header */}
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                            {/* Vendor Info */}
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Vendor ID</p>
                              <p className="font-bold text-gray-900">{quote.vendorId || quote._id.slice(-8)}</p>
                              <p className="text-sm text-gray-700 font-medium mt-1">{quote.vendorName || 'N/A'}</p>
                              <p className="text-xs text-gray-500">{quote.vendorEmail}</p>
                            </div>

                            {/* Lot Info */}
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Lot</p>
                              <p className="font-bold text-blue-600">{quote.lotName || quote.lotId}</p>
                              <div className="flex items-center gap-1 mt-1">
                                <Package size={14} className="text-gray-400" />
                                <p className="text-sm text-gray-600">{quote.items?.length || 0} items</p>
                              </div>
                            </div>

                            {/* Deadline & Warranty */}
                            <div>
                              <div className="mb-2">
                                <p className="text-xs text-gray-500 mb-1">Completion Date</p>
                                <div className="flex items-center gap-1">
                                  <Calendar size={14} className="text-gray-400" />
                                  <p className="text-sm font-medium text-gray-900">
                                    {new Date(quote.projectDeadline).toLocaleDateString('fr-FR')}
                                  </p>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Warranty</p>
                                <div className="flex items-center gap-1">
                                  <Shield size={14} className="text-gray-400" />
                                  <p className="text-sm font-medium text-gray-900">
                                    {quote.warrantyDuration || 0} months
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Total */}
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Total Amount (TTC)</p>
                              <p className="text-2xl font-bold text-gray-900">{total.toLocaleString('fr-FR')}</p>
                              <p className="text-xs text-gray-600">DZD</p>
                              {quote.tvaPercent > 0 && (
                                <p className="text-xs text-gray-500 mt-1">TVA: {quote.tvaPercent}%</p>
                              )}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col gap-2">
                            {!isBest && (
                              <button
                                onClick={() => setBest({quote, value: total})}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium shadow-md"
                              >
                                <Award size={18} />
                                Select as Best
                              </button>
                            )}
                            {isBest && (
                              <div className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-bold shadow-lg">
                                <CheckCircle size={18} />
                                Best Offer
                              </div>
                            )}
                            <button
                              onClick={() => toggleRow(quote._id)}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                            >
                              {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                              {isExpanded ? 'Hide' : 'View'} Items
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Items Details */}
                      {isExpanded && (
                        <div className="border-t-2 border-gray-200 bg-gray-50 p-6">
                          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Package className="text-blue-600" size={20} />
                            Items Breakdown
                          </h4>
                          <div className="overflow-x-auto rounded-lg border border-gray-300">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="bg-gray-100 border-b-2 border-gray-300">
                                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-700">#</th>
                                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-700">Designation</th>
                                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-700">Description</th>
                                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-700">Quantity</th>
                                  <th className="px-4 py-3 text-right text-xs font-bold text-gray-700">Unit Price</th>
                                  <th className="px-4 py-3 text-right text-xs font-bold text-gray-700">Line Total</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200 bg-white">
                                {quote.items?.map((item, itemIdx) => (
                                  <tr key={itemIdx} className="hover:bg-blue-50 transition-colors">
                                    <td className="px-4 py-3">
                                      <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full font-bold text-xs">
                                        {item.numLot || itemIdx + 1}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-gray-900">{item.designation}</td>
                                    <td className="px-4 py-3 text-gray-600 text-xs">{item.vendorDescription || '—'}</td>
                                    <td className="px-4 py-3 text-center">
                                      <span className="inline-block px-3 py-1 bg-gray-100 rounded-full font-bold text-gray-900">
                                        {item.quantity}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                                      {parseFloat(item.vendorPrice).toLocaleString('fr-FR')} DZD
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-blue-600">
                                      {(parseFloat(item.vendorPrice) * item.quantity).toLocaleString('fr-FR')} DZD
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot className="bg-gray-50 border-t-2 border-gray-300">
                                <tr>
                                  <td colSpan="5" className="px-4 py-3 text-right font-bold text-gray-700">
                                    Subtotal:
                                  </td>
                                  <td className="px-4 py-3 text-right font-bold text-gray-900">
                                    {subtotal.toLocaleString('fr-FR')} DZD
                                  </td>
                                </tr>
                                {quote.tvaPercent > 0 && (
                                  <tr>
                                    <td colSpan="5" className="px-4 py-3 text-right font-semibold text-gray-700">
                                      TVA ({quote.tvaPercent}%):
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-gray-900">
                                      {((total - subtotal)).toLocaleString('fr-FR')} DZD
                                    </td>
                                  </tr>
                                )}
                                <tr className="bg-blue-50">
                                  <td colSpan="5" className="px-4 py-4 text-right font-bold text-gray-900 text-base">
                                    TOTAL TTC:
                                  </td>
                                  <td className="px-4 py-4 text-right font-bold text-blue-600 text-lg">
                                    {total.toLocaleString('fr-FR')} DZD
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>

                          {/* Amount in Arabic Words */}
                          <div className="mt-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                            <p className="text-xs font-semibold text-gray-700 mb-1">المبلغ الإجمالي بالحروف:</p>
                            <p className="text-sm font-bold text-green-800" style={{ direction: 'rtl', textAlign: 'right' }}>
                              {numberToArabicWords(total)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </Layout>
    
  );
};

export default OffersOuverturePage;