// admin/Dashboard.jsx - PROFESSIONAL ANALYTICS DASHBOARD
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout.jsx';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  Package,
  Calendar,
  DollarSign,
  Building2,
  Award,
  Activity,
  ChevronRight,
  Eye,
  Download,
  Filter,
  MoreVertical,
  ArrowUpRight,
  Clock,
  CheckCircle,
  Star,
  Target,
  PieChart,
  BarChart3,
  LineChart as LineChartIcon,
  Plus,
  Search,
  Settings
} from 'lucide-react';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const [timeRange, setTimeRange] = useState('6M');
  const [loading, setLoading] = useState(false);
  const chartRef1 = useRef(null);
  const chartRef2 = useRef(null);

  // Mock data - In production, this would come from your backend API
  const monthlyBudgetData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Budget (Millions DA)',
        data: [45, 52, 38, 64, 72, 58, 65, 78, 85, 92, 88, 95],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8
      }
    ]
  };

  const monthlyProjectsData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Projects Created',
        data: [8, 12, 7, 15, 18, 14, 16, 20, 22, 19, 17, 24],
        backgroundColor: 'rgba(16, 185, 129, 0.9)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 0,
        borderRadius: 6,
        barPercentage: 0.7,
        categoryPercentage: 0.7
      }
    ]
  };

  const topSuppliersData = {
    labels: ['Tech Solutions Inc.', 'Lab Equipment Co.', 'Office Supplies Ltd.'],
    datasets: [
      {
        data: [42, 28, 30],
        backgroundColor: [
          'rgba(59, 130, 246, 0.9)',
          'rgba(16, 185, 129, 0.9)',
          'rgba(139, 92, 246, 0.9)'
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(139, 92, 246)'
        ],
        borderWidth: 2,
        cutout: '75%'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#111827',
        bodyColor: '#4B5563',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (label.includes('Budget')) {
                label += `${context.parsed.y.toLocaleString()}M DA`;
              } else {
                label += context.parsed.y;
              }
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          display: false
        },
        ticks: {
          color: '#6B7280'
        }
      },
      y: {
        grid: {
          color: 'rgba(229, 231, 235, 0.5)',
          drawBorder: false
        },
        border: {
          display: false
        },
        ticks: {
          color: '#6B7280',
          callback: function(value) {
            return value.toLocaleString();
          }
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  };

  const barChartOptions = {
    ...chartOptions,
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          display: false
        },
        ticks: {
          color: '#6B7280'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(229, 231, 235, 0.5)',
          drawBorder: false
        },
        border: {
          display: false
        },
        ticks: {
          color: '#6B7280',
          stepSize: 5
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.parsed}%`;
          }
        }
      }
    }
  };

  const topSuppliers = [
    {
      id: 1,
      name: 'Tech Solutions Inc.',
      projects: 15,
      totalAmount: '45.2M DA',
      rating: 4.8,
      change: '+12%',
      category: 'IT Equipment'
    },
    {
      id: 2,
      name: 'Lab Equipment Co.',
      projects: 10,
      totalAmount: '32.7M DA',
      rating: 4.6,
      change: '+8%',
      category: 'Laboratory'
    },
    {
      id: 3,
      name: 'Office Supplies Ltd.',
      projects: 8,
      totalAmount: '18.5M DA',
      rating: 4.4,
      change: '+5%',
      category: 'Office Furniture'
    }
  ];

  const performanceMetrics = [
    {
      title: 'Total Budget Allocated',
      value: '578.4M DA',
      change: '+15.2%',
      trend: 'up',
      icon: <DollarSign className="w-5 h-5" />
    },
    {
      title: 'Active Projects',
      value: '24',
      change: '+8.3%',
      trend: 'up',
      icon: <Package className="w-5 h-5" />
    },
    {
      title: 'Avg. Project Value',
      value: '24.1M DA',
      change: '+6.7%',
      trend: 'up',
      icon: <Activity className="w-5 h-5" />
    },
    {
      title: 'Processing Time',
      value: '7.2 days',
      change: '-1.8 days',
      trend: 'down',
      icon: <Clock className="w-5 h-5" />
    }
  ];

  useEffect(() => {
    // In production, fetch data from API based on timeRange
    console.log('Fetching data for time range:', timeRange);
  }, [timeRange]);

  const downloadChart = (chartRef, filename) => {
    if (chartRef.current) {
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = chartRef.current.toBase64Image();
      link.click();
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200/80 px-8 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Procurement Analytics Dashboard</h1>
                <p className="text-gray-600 mt-2">Comprehensive insights and performance metrics</p>
              </div>
              
              <div className="flex items-center space-x-4 mt-4 lg:mt-0">
                <div className="flex items-center bg-gray-100 rounded-xl px-4 py-2">
                  <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-700">
                    {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors flex items-center">
                  <Plus className="w-4 h-4 mr-2" />
                  New Project
                </button>
              </div>
            </div>
            
            {/* Time Range Filter */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {['1M', '3M', '6M', '1Y', 'All'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                      timeRange === range
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-3">
                <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <Download className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <Filter className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-8 py-8">
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {performanceMetrics.map((metric, index) => (
              <div key={index} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${
                    metric.trend === 'up' ? 'bg-emerald-50' : 'bg-amber-50'
                  }`}>
                    <div className={`${
                      metric.trend === 'up' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {metric.icon}
                    </div>
                  </div>
                  <div className={`flex items-center text-sm font-medium ${
                    metric.trend === 'up' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {metric.trend === 'up' ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {metric.change}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</div>
                <div className="text-sm text-gray-600">{metric.title}</div>
              </div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Monthly Budget Chart */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Monthly Budget Allocation</h2>
                  <p className="text-gray-600 text-sm">Total budget created per month (Millions DA)</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => downloadChart(chartRef1, 'monthly-budget')}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                    title="Download Chart"
                  >
                    <Download className="w-5 h-5 text-gray-600" />
                  </button>
                  <div className="flex items-center text-sm text-gray-700">
                    <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                    Budget
                  </div>
                </div>
              </div>
              
              <div className="h-80">
                <Line
                  ref={chartRef1}
                  data={monthlyBudgetData}
                  options={{
                    ...chartOptions,
                    plugins: {
                      ...chartOptions.plugins,
                      title: {
                        display: false
                      }
                    }
                  }}
                />
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-gray-900">Avg. Monthly Growth:</span> 12.4%
                  </div>
                  <button className="text-blue-600 text-sm font-medium hover:text-blue-800 flex items-center">
                    View Details
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>

            {/* Monthly Projects Chart */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Projects Creation Trend</h2>
                  <p className="text-gray-600 text-sm">Number of projects created per month</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => downloadChart(chartRef2, 'monthly-projects')}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                    title="Download Chart"
                  >
                    <Download className="w-5 h-5 text-gray-600" />
                  </button>
                  <div className="flex items-center text-sm text-gray-700">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
                    Projects
                  </div>
                </div>
              </div>
              
              <div className="h-80">
                <Bar
                  ref={chartRef2}
                  data={monthlyProjectsData}
                  options={barChartOptions}
                />
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-gray-900">Total Projects This Year:</span> 192
                  </div>
                  <button className="text-blue-600 text-sm font-medium hover:text-blue-800 flex items-center">
                    Export Data
                    <Download className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top Suppliers */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Top Suppliers by Projects</h2>
                  <p className="text-gray-600 text-sm">Most active suppliers in procurement</p>
                </div>
                <button className="text-blue-600 text-sm font-medium hover:text-blue-800 flex items-center">
                  View All Suppliers
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
              
              <div className="space-y-4">
                {topSuppliers.map((supplier) => (
                  <div 
                    key={supplier.id}
                    className="flex items-center p-4 rounded-xl border border-gray-100 hover:bg-gray-50/50 transition-colors group"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center mr-4">
                      <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{supplier.name}</h3>
                        <div className="flex items-center text-sm">
                          <Star className="w-4 h-4 text-amber-500 mr-1" />
                          <span className="font-medium">{supplier.rating}</span>
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="mr-4">{supplier.projects} projects</span>
                        <span>{supplier.totalAmount}</span>
                      </div>
                      <div className="mt-2">
                        <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                          {supplier.category}
                        </span>
                      </div>
                    </div>
                    
                    <div className="ml-4 text-right">
                      <div className={`text-sm font-medium ${
                        supplier.change.startsWith('+') ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        {supplier.change}
                      </div>
                      <div className="text-xs text-gray-500">growth</div>
                    </div>
                    
                    <button className="ml-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100 rounded-xl">
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Suppliers Distribution */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Suppliers Distribution</h2>
                <p className="text-gray-600 text-sm">Market share by top suppliers</p>
              </div>
              
              <div className="h-64 mb-6">
                <Doughnut
                  data={topSuppliersData}
                  options={doughnutOptions}
                />
              </div>
              
              <div className="space-y-3">
                {topSuppliersData.labels.map((label, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50">
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-3"
                        style={{ backgroundColor: topSuppliersData.datasets[0].backgroundColor[index] }}
                      />
                      <span className="text-sm text-gray-700">{label}</span>
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      {topSuppliersData.datasets[0].data[index]}%
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">Total Active Suppliers</div>
                  <div className="text-2xl font-bold text-gray-900">48</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="mt-8 bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between">
              <div className="mb-6 lg:mb-0">
                <div className="flex items-center mb-3">
                  <Target className="w-5 h-5 text-blue-400 mr-3" />
                  <h3 className="text-lg font-bold">Performance Summary</h3>
                </div>
                <p className="text-gray-300 text-sm">
                  All metrics trending positively this quarter. Continue optimizing procurement processes.
                </p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold">24.1M DA</div>
                  <div className="text-sm text-gray-300">Avg. Project</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">94%</div>
                  <div className="text-sm text-gray-300">On Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">12.4%</div>
                  <div className="text-sm text-gray-300">Growth Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">4.7/5</div>
                  <div className="text-sm text-gray-300">Satisfaction</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .chart-container {
          position: relative;
          height: 400px;
          width: 100%;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </Layout>
  );
};

export default Dashboard;