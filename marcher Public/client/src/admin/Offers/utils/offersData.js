export const mockOffers = [
  {
    id: 'OFF-2024-001',
    projectId: 'PRJ-2024-001',
    projectName: 'Laboratory Equipment Purchase',
    projectType: 'consultation',
    fournisseur: {
      id: 'F001',
      name: 'Tech Solutions SARL',
      email: 'contact@techsolutions.dz',
      phone: '+213 550 123 456',
      address: 'Algiers, Algeria',
      rating: 4.5,
      totalOffers: 24
    },
    lots: [
      {
        lotId: 1,
        lotName: 'Microscopes',
        items: [
          {
            designation: 'Digital Microscope 1000x',
            quantity: 5,
            unitPrice: 1250000,
            totalPrice: 6250000,
            specifications: 'Brand: Olympus, Warranty: 3 years'
          },
          {
            designation: 'Stereo Microscope',
            quantity: 3,
            unitPrice: 850000,
            totalPrice: 2550000,
            specifications: 'Brand: Leica, With camera'
          }
        ],
        totalAmount: 8800000,
        technicalScore: 85,
        financialScore: 90,
        overallScore: 87.5,
        status: 'qualified'
      },
      {
        lotId: 2,
        lotName: 'Centrifuges',
        items: [
          {
            designation: 'High-speed Centrifuge',
            quantity: 2,
            unitPrice: 3500000,
            totalPrice: 7000000,
            specifications: 'Max 15000 RPM, Refrigerated'
          }
        ],
        totalAmount: 7000000,
        technicalScore: 92,
        financialScore: 88,
        overallScore: 90,
        status: 'qualified'
      }
    ],
    totalAmount: 15800000,
    submissionDate: '2024-03-15T10:30:00Z',
    validityPeriod: 90, // days
    status: 'under_review',
    documents: [
      { name: 'Technical Proposal.pdf', type: 'technical', size: '2.4 MB' },
      { name: 'Financial Offer.pdf', type: 'financial', size: '1.8 MB' },
      { name: 'Company Registration.pdf', type: 'legal', size: '3.2 MB' }
    ],
    notes: 'Offers include installation and training',
    createdAt: '2024-03-15T10:30:00Z',
    updatedAt: '2024-03-20T14:15:00Z'
  },
  {
    id: 'OFF-2024-002',
    projectId: 'PRJ-2024-002',
    projectName: 'Library Furniture',
    projectType: 'bon_commande',
    fournisseur: {
      id: 'F002',
      name: 'Algerian Wood Industries',
      email: 'sales@algerianwood.dz',
      phone: '+213 770 987 654',
      address: 'Oran, Algeria',
      rating: 4.2,
      totalOffers: 18
    },
    lots: [
      {
        lotId: 1,
        lotName: 'Study Tables',
        items: [
          {
            designation: 'University Study Table',
            quantity: 50,
            unitPrice: 45000,
            totalPrice: 2250000,
            specifications: 'Wooden, Size: 120x60cm'
          }
        ],
        totalAmount: 2250000,
        technicalScore: 78,
        financialScore: 95,
        overallScore: 86.5,
        status: 'disqualified'
      }
    ],
    totalAmount: 2250000,
    submissionDate: '2024-03-18T14:20:00Z',
    validityPeriod: 60,
    status: 'disqualified',
    documents: [
      { name: 'Price Quotation.pdf', type: 'financial', size: '1.2 MB' },
      { name: 'Product Catalog.pdf', type: 'technical', size: '4.5 MB' }
    ],
    notes: 'Sample provided for quality check',
    createdAt: '2024-03-18T14:20:00Z',
    updatedAt: '2024-03-22T09:45:00Z'
  },
  {
    id: 'OFF-2024-003',
    projectId: 'PRJ-2024-003',
    projectName: 'Campus Network Infrastructure',
    projectType: 'consultation',
    fournisseur: {
      id: 'F003',
      name: 'NetCom Algeria',
      email: 'info@netcom.dz',
      phone: '+213 560 234 567',
      address: 'Constantine, Algeria',
      rating: 4.8,
      totalOffers: 32
    },
    lots: [
      {
        lotId: 1,
        lotName: 'Network Switches',
        items: [
          {
            designation: '48-port Gigabit Switch',
            quantity: 10,
            unitPrice: 850000,
            totalPrice: 8500000,
            specifications: 'Cisco Catalyst 9200, POE+'
          }
        ],
        totalAmount: 8500000,
        technicalScore: 95,
        financialScore: 82,
        overallScore: 88.5,
        status: 'qualified'
      },
      {
        lotId: 2,
        lotName: 'Wireless Access Points',
        items: [
          {
            designation: 'Enterprise WiFi 6 AP',
            quantity: 25,
            unitPrice: 320000,
            totalPrice: 8000000,
            specifications: 'Cisco 9120, WiFi 6, Indoor'
          }
        ],
        totalAmount: 8000000,
        technicalScore: 90,
        financialScore: 85,
        overallScore: 87.5,
        status: 'qualified'
      },
      {
        lotId: 3,
        lotName: 'Network Cabling',
        items: [
          {
            designation: 'CAT6 Ethernet Cable',
            quantity: 5000,
            unitPrice: 1500,
            totalPrice: 7500000,
            specifications: '1000ft rolls, shielded'
          }
        ],
        totalAmount: 7500000,
        technicalScore: 88,
        financialScore: 80,
        overallScore: 84,
        status: 'pending'
      }
    ],
    totalAmount: 24000000,
    submissionDate: '2024-03-20T09:15:00Z',
    validityPeriod: 120,
    status: 'under_review',
    documents: [
      { name: 'Technical Specifications.pdf', type: 'technical', size: '5.2 MB' },
      { name: 'Bill of Quantities.pdf', type: 'financial', size: '2.1 MB' },
      { name: 'Implementation Plan.pdf', type: 'technical', size: '3.7 MB' }
    ],
    notes: 'Includes 2 years maintenance',
    createdAt: '2024-03-20T09:15:00Z',
    updatedAt: '2024-03-25T11:30:00Z'
  }
];

export const offerStats = {
  totalOffers: 156,
  underReview: 42,
  qualified: 67,
  disqualified: 29,
  awarded: 18,
  totalValue: 2450000000, // 2.45 billion DZD
  avgResponseTime: '3.2 days',
  topFournisseur: 'Tech Solutions SARL'
};

export const projectLots = [
  {
    projectId: 'PRJ-2024-001',
    projectName: 'Laboratory Equipment Purchase',
    lots: [
      { id: 1, name: 'Microscopes', budget: 10000000, offers: 8 },
      { id: 2, name: 'Centrifuges', budget: 8000000, offers: 5 },
      { id: 3, name: 'Incubators', budget: 6000000, offers: 3 }
    ]
  },
  {
    projectId: 'PRJ-2024-003',
    projectName: 'Campus Network Infrastructure',
    lots: [
      { id: 1, name: 'Network Switches', budget: 10000000, offers: 12 },
      { id: 2, name: 'Wireless Access Points', budget: 9000000, offers: 9 },
      { id: 3, name: 'Network Cabling', budget: 8000000, offers: 7 }
    ]
  }
];

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('fr-DZ', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount) + ' DA';
};

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-DZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};