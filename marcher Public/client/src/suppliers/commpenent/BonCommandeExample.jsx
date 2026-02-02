import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  Building, 
  Package, 
  CheckCircle, 
  Download, 
  Printer, 
  Mail,
  MapPin,
  Phone,
  User,
  ClipboardCheck,
  AlertCircle,
  Info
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

const BonCommandeExample = () => {
  const [acknowledged, setAcknowledged] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Enhanced example data with more details
  const example = {
    poNumber: 'BC-2026-001',
    project: 'Lab Equipment Procurement - Faculty of Sciences',
    projectCode: 'PROJ-2026-LAB-001',
    date: '2026-02-02',
    deliveryDate: '2026-03-15',
    supplier: {
      name: 'Scientific Equipment Algeria SARL',
      address: 'Zone Industrielle, Rouiba, Algiers',
      phone: '+213 23 85 42 10',
      email: 'contact@scientific-eq.dz',
      taxId: 'NIF: 001234567890123'
    },
    buyer: {
      name: 'University of Sciences and Technology - USTHB',
      department: 'Procurement Department',
      address: 'BP 32, El-Alia, Bab Ezzouar, Algiers',
      phone: '+213 21 24 79 50',
      representative: 'Dr. Ahmed BENCHEIKH',
      position: 'Head of Procurement'
    },
    items: [
      { 
        num: 1,
        desc: 'Optical Microscope - Model BX53',
        brand: 'Olympus',
        reference: 'BX53-LED',
        qty: 2, 
        unit: 'pcs', 
        price: 450000,
        warranty: '24 months',
        deliveryTime: '30 days'
      },
      { 
        num: 2,
        desc: 'Test Tubes (Borosilicate Glass)',
        brand: 'DURAN',
        reference: 'TT-18-150',
        qty: 100, 
        unit: 'box', 
        price: 2000,
        warranty: '12 months',
        deliveryTime: '15 days'
      },
      { 
        num: 3,
        desc: 'Digital Balance - Precision 0.001g',
        brand: 'Sartorius',
        reference: 'QUINTIX224-1S',
        qty: 3, 
        unit: 'pcs', 
        price: 180000,
        warranty: '36 months',
        deliveryTime: '45 days'
      },
      { 
        num: 4,
        desc: 'Laboratory Glassware Set',
        brand: 'Schott',
        reference: 'LAB-SET-PRO',
        qty: 5, 
        unit: 'set', 
        price: 25000,
        warranty: '12 months',
        deliveryTime: '20 days'
      },
    ],
    paymentTerms: '30% advance, 70% upon delivery',
    deliveryTerms: 'FOB University Campus',
    notes: 'Please confirm receipt within 5 business days and proceed with immediate shipping. All items must be accompanied by certificates of conformity and user manuals in French or English.',
    status: 'pending',
    authorizedBy: 'Prof. Karim MESSAOUDI',
    authorizedPosition: 'Vice-Rector for Development',
    approvalDate: '2026-02-01'
  };

  const subtotal = example.items.reduce((s, i) => s + (i.qty * i.price), 0);
  const taxRate = 0.19; // 19% TVA
  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;

  const handleAcknowledge = () => {
    setShowConfirmation(true);
  };

  const confirmAcknowledgment = () => {
    setAcknowledged(true);
    setShowConfirmation(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    alert('Download functionality would generate PDF here');
  };

  const handleEmail = () => {
    alert('Email functionality would send to supplier here');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Actions - Print Friendly Hidden */}
        

        {/* Main Document */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
          {/* Document Header */}
          <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <FileText size={40} className="text-blue-200" />
                  <div>
                    <h1 className="text-3xl font-bold">Purchase Order</h1>
                  </div>
                </div>
                <div className="mt-4 space-y-1">
                  <p className="text-lg font-semibold">N°: {example.poNumber}</p>
                  <p className="text-sm text-blue-100">Code Projet: {example.projectCode}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <Calendar size={16} />
                    <span>Date d'émission</span>
                  </div>
                  <p className="text-2xl font-bold">{new Date(example.date).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          {acknowledged && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3">
              <CheckCircle className="text-green-600" size={24} />
              <div>
                <p className="font-semibold text-green-900">Acknowledged</p>
                <p className="text-sm text-green-700">Receipt confirmed on {new Date().toLocaleDateString('fr-FR')}</p>
              </div>
            </div>
          )}

          {/* Buyer and Supplier Information */}
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-gray-200">
            {/* Buyer Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Building className="text-blue-600" size={20} />
                <h3 className="font-bold text-gray-900 text-lg">ACHETEUR / BUYER</h3>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                <p className="font-bold text-gray-900">{example.buyer.name}</p>
                <p className="text-sm text-gray-700">{example.buyer.department}</p>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                  <p>{example.buyer.address}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={16} />
                  <p>{example.buyer.phone}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-200">
                  <div className="flex items-center gap-2 text-sm">
                    <User size={16} className="text-blue-600" />
                    <div>
                      <p className="font-semibold text-gray-900">{example.buyer.representative}</p>
                      <p className="text-xs text-gray-600">{example.buyer.position}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Supplier Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Package className="text-green-600" size={20} />
                <h3 className="font-bold text-gray-900 text-lg">FOURNISSEUR / SUPPLIER</h3>
              </div>
              <div className="bg-green-50 rounded-lg p-4 space-y-2">
                <p className="font-bold text-gray-900">{example.supplier.name}</p>
                <p className="text-xs text-gray-600">{example.supplier.taxId}</p>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                  <p>{example.supplier.address}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={16} />
                  <p>{example.supplier.phone}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={16} />
                  <p>{example.supplier.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Project Information */}
          <div className="p-8 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Info className="text-indigo-600" size={20} />
              <h3 className="font-bold text-gray-900">PROJECT DETAILS</h3>
            </div>
            <p className="text-gray-700 font-medium mb-3">{example.project}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/60 rounded-lg p-3">
                <p className="text-gray-600 text-xs mb-1">Delivery Date</p>
                <p className="font-bold text-gray-900">{new Date(example.deliveryDate).toLocaleDateString('fr-FR')}</p>
              </div>
              <div className="bg-white/60 rounded-lg p-3">
                <p className="text-gray-600 text-xs mb-1">Payment Terms</p>
                <p className="font-semibold text-gray-900">{example.paymentTerms}</p>
              </div>
              <div className="bg-white/60 rounded-lg p-3">
                <p className="text-gray-600 text-xs mb-1">Delivery Terms</p>
                <p className="font-semibold text-gray-900">{example.deliveryTerms}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <ClipboardCheck className="text-gray-600" size={20} />
              <h3 className="font-bold text-gray-900 text-lg">ITEMS / ARTICLES</h3>
            </div>
            
            <div className="overflow-x-auto rounded-lg border-2 border-gray-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase">#</th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase">Description</th>
                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase">Brand/Ref</th>
                    <th className="px-4 py-4 text-center text-xs font-bold text-gray-700 uppercase">Qty</th>
                    <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase">Unit Price</th>
                    <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase">Total</th>
                    <th className="px-4 py-4 text-center text-xs font-bold text-gray-700 uppercase">Warranty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {example.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full font-bold text-xs">
                          {item.num}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-gray-900">{item.desc}</p>
                        <p className="text-xs text-gray-500 mt-1">Delivery: {item.deliveryTime}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-gray-900">{item.brand}</p>
                        <p className="text-xs text-gray-500">{item.reference}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="inline-block px-3 py-1 bg-gray-100 rounded-full font-bold text-gray-900">
                          {item.qty} {item.unit}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-semibold text-gray-900">
                        {item.price.toLocaleString('fr-FR')} DZD
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-blue-600 text-base">
                        {(item.qty * item.price).toLocaleString('fr-FR')} DZD
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="inline-block px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                          {item.warranty}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Section */}
            <div className="mt-6 space-y-4">
              {/* Subtotal, Tax, Total */}
              <div className="flex justify-end">
                <div className="w-full md:w-96 space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700 font-medium">Sous-total (Subtotal):</span>
                    <span className="text-lg font-bold text-gray-900">
                      {subtotal.toLocaleString('fr-FR')} DZD
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <span className="text-gray-700 font-medium">TVA (19%):</span>
                    <span className="text-lg font-bold text-amber-700">
                      {taxAmount.toLocaleString('fr-FR')} DZD
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg">
                    <span className="text-white font-bold text-lg">TOTAL TTC:</span>
                    <span className="text-white font-bold text-2xl">
                      {total.toLocaleString('fr-FR')} DZD
                    </span>
                  </div>
                </div>
              </div>

              {/* Amount in Arabic Words */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200 shadow-md">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900 mb-2">Montant en lettres / Amount in words:</p>
                    <p className="text-base font-bold text-green-800 leading-relaxed" style={{ direction: 'rtl', textAlign: 'right' }}>
                      {numberToArabicWords(total)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        

          {/* Acknowledgment Button */}
          
        </div>

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-gray-600 print:hidden">
          <p>This is an official purchase order document. Please retain for your records.</p>
          <p className="mt-1">For any queries, please contact the procurement department.</p>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="text-green-600" size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Confirm Acknowledgment</h3>
            </div>
            <p className="text-gray-700 mb-6">
              Are you sure you want to acknowledge receipt of this purchase order? This action will notify the buyer that you have received and reviewed the order.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmAcknowledgment}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Yes, Acknowledge
              </button>
              <button
                onClick={() => setShowConfirmation(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BonCommandeExample;