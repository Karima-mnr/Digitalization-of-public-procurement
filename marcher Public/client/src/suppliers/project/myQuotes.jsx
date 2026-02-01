import React, { useState, useEffect } from 'react';
import api from '../../api/axios.js';
import { 
  FileText, 
  Calendar,
  Package,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  ArrowLeft
} from 'lucide-react';

const MyQuotes = () => {
  // Get sidebar state from context
  const [loading, setLoading] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const [selectedQuote, setSelectedQuote] = useState(null);

  useEffect(() => {
    fetchMyQuotes();
  }, []);

  const fetchMyQuotes = async () => {
    setLoading(true);
    try {
      const response = await api.get('/vendor/quotes');
      setQuotes(response.data);
    } catch (err) {
      console.error('Error fetching quotes:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        bg: 'bg-amber-100',
        text: 'text-amber-700',
        icon: <Clock size={14} />
      },
      accepted: {
        bg: 'bg-green-100',
        text: 'text-green-700',
        icon: <CheckCircle size={14} />
      },
      rejected: {
        bg: 'bg-red-100',
        text: 'text-red-700',
        icon: <XCircle size={14} />
      }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span className={`flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${config.bg} ${config.text}`}>
        {config.icon}
        <span className="ml-1 capitalize">{status}</span>
      </span>
    );
  };

  const calculateQuoteTotal = (items) => {
    return items.reduce((sum, item) => sum + (item.vendorMontant || 0), 0);
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
            <p className="text-gray-600">Loading your quotes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (selectedQuote) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <button
          onClick={() => setSelectedQuote(null)}
          className="mb-6 flex items-center text-blue-600 hover:text-blue-700 font-medium"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to My Quotes
        </button>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Quote Details</h2>
              <p className="text-gray-600">Project: {selectedQuote.projectName}</p>
              <p className="text-gray-600">Lot: {selectedQuote.lotName}</p>
            </div>
            {getStatusBadge(selectedQuote.status)}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Vendor Information</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p><strong>Company:</strong> {selectedQuote.vendorName}</p>
                <p><strong>Email:</strong> {selectedQuote.vendorEmail}</p>
                {selectedQuote.vendorPhone && (
                  <p><strong>Phone:</strong> {selectedQuote.vendorPhone}</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Quote Information</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p><strong>Submitted:</strong> {formatDate(selectedQuote.submittedAt)}</p>
                <p><strong>Total Amount:</strong> {calculateQuoteTotal(selectedQuote.items).toFixed(2)} DZD</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Items</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Num</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Item</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Qty</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Unit Price</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {selectedQuote.items.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                          {item.numLot}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{item.designation}</p>
                        <p className="text-sm text-gray-500">{item.vendorDescription}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{item.quantity}</td>
                      <td className="px-4 py-3 text-gray-700 font-medium">
                        {item.vendorPrice.toFixed(2)} DZD
                      </td>
                      <td className="px-4 py-3 text-gray-900 font-semibold">
                        {item.vendorMontant.toFixed(2)} DZD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end">
              <div className="bg-blue-50 px-6 py-3 rounded-lg">
                <span className="text-sm text-gray-600 mr-3">Total Quote:</span>
                <span className="text-lg font-bold text-blue-600">
                  {calculateQuoteTotal(selectedQuote.items).toFixed(2)} DZD
                </span>
              </div>
            </div>
          </div>

          {selectedQuote.notes && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Additional Notes</h3>
              <p className="text-sm text-gray-600">{selectedQuote.notes}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">My Quotes</h1>
        <p className="text-gray-600 text-sm">View and manage your submitted quotes</p>
      </div>

      {quotes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <FileText size={48} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-lg font-semibold text-gray-600 mb-1">No Quotes Yet</h3>
          <p className="text-gray-500 text-sm">You haven't submitted any quotes yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quotes.map((quote) => (
            <div
              key={quote._id}
              className="bg-white rounded-lg shadow border border-gray-200 p-5 hover:shadow-lg transition-all cursor-pointer hover:border-blue-300"
              onClick={() => setSelectedQuote(quote)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">
                    {quote.projectName}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-1">{quote.lotName}</p>
                </div>
                {getStatusBadge(quote.status)}
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex items-center">
                  <Calendar size={16} className="mr-2 text-gray-400" />
                  {formatDate(quote.submittedAt)}
                </div>
                <div className="flex items-center">
                  <Package size={16} className="mr-2 text-gray-400" />
                  {quote.items.length} Items
                </div>
                <div className="flex items-center">
                  <DollarSign size={16} className="mr-2 text-gray-400" />
                  {calculateQuoteTotal(quote.items).toFixed(2)} DZD
                </div>
              </div>

              <button className="w-full flex items-center justify-center px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors">
                <Eye size={18} className="mr-2" />
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyQuotes;