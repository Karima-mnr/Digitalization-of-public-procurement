import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout.jsx';
import axios from 'axios';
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
  Settings,
  BookOpen,
  GraduationCap,
  School,
  Book,
  Shield,
  Globe,
  Flag,
  ChartBar,
  Trophy,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from 'lucide-react';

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
  const [timeRange, setTimeRange] = useState('2024');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  // const [selectedUniversity, setSelectedUniversity] = useState('all');
  const chartRef1 = useRef(null);
  const chartRef2 = useRef(null);
  const chartRef3 = useRef(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get('http://localhost:5000/api/projects');
        
        if (response.data.status === 'success') {
          const projects = response.data.data.projects || [];
          
          // Process data for charts and statistics
          const processedData = processDashboardData(projects);
          setDashboardData(processedData);
        } else {
          throw new Error('Failed to fetch dashboard data');
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Erreur de chargement des données. Veuillez réessayer.');
        setDashboardData(getMockDashboardData());
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const processDashboardData = (projects) => {
    const currentYear = new Date().getFullYear();
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    
    const monthlyBudget = Array(12).fill(0);
    const monthlyProjects = Array(12).fill(0);
    const monthlyPublished = Array(12).fill(0);
    
    let totalBudget = 0;
    let totalProjects = projects.length;
    let publishedProjects = 0;
    let draftProjects = 0;
    let totalLots = 0;
    let totalItems = 0;
    
    projects.forEach(project => {
      if (project.status === 'published') publishedProjects++;
      if (project.status === 'draft') draftProjects++;
      
      let projectBudget = 0;
      if (project.lots && project.lots.length > 0) {
        totalLots += project.lots.length;
        
        project.lots.forEach(lot => {
          if (lot.items && lot.items.length > 0) {
            totalItems += lot.items.length;
            
            lot.items.forEach(item => {
              projectBudget += item.montant || 0;
            });
          }
        });
      }
      
      totalBudget += projectBudget;
      
      if (project.createdAt) {
        const projectDate = new Date(project.createdAt);
        if (projectDate.getFullYear() === currentYear) {
          const month = projectDate.getMonth();
          monthlyProjects[month]++;
          monthlyBudget[month] += projectBudget;
        }
      }
      
      if (project.publicationDate) {
        const pubDate = new Date(project.publicationDate);
        if (pubDate.getFullYear() === currentYear) {
          const month = pubDate.getMonth();
          monthlyPublished[month]++;
        }
      }
    });

    const avgProjectValue = totalProjects > 0 ? totalBudget / totalProjects : 0;
    const avgLotsPerProject = totalProjects > 0 ? totalLots / totalProjects : 0;
    const avgItemsPerLot = totalLots > 0 ? totalItems / totalLots : 0;
    const publishedPercentage = totalProjects > 0 ? (publishedProjects / totalProjects) * 100 : 0;

    const monthlyBudgetData = {
      labels: months,
      datasets: [
        {
          label: 'Budget Mensuel (Millions DA)',
          data: monthlyBudget.map(amount => (amount / 1000000).toFixed(2)),
          borderColor: '#3C76B8',
          backgroundColor: '#3C76B8',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#3C76B8',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }
      ]
    };

    const monthlyProjectsData = {
      labels: months,
      datasets: [
        {
          label: 'Projets Créés',
          data: monthlyProjects,
          backgroundColor: '#3C76B8',
          borderColor: '#3C76B8',
          borderWidth: 0,
          borderRadius: 6,
          barPercentage: 0.7,
          categoryPercentage: 0.7
        },
        {
          label: 'Projets Publiés',
          data: monthlyPublished,
          backgroundColor: 'rgba(139, 92, 246, 0.9)',
          borderColor: 'rgb(139, 92, 246)',
          borderWidth: 0,
          borderRadius: 6,
          barPercentage: 0.7,
          categoryPercentage: 0.7
        }
      ]
    };

    const topSuppliersData = {
      labels: ['Fournisseur A', 'Fournisseur B', 'Fournisseur C'],
      datasets: [
        {
          data: [42, 28, 30],
          backgroundColor: [
            '#3C76B8',
            '#BCD2C0',
            '#D0CFFB'
          ],
          borderColor: [
            '#3C76B8',
            '#BCD2C0',
            '#D0CFFB'
          ],
          borderWidth: 2,
          cutout: '75%'
        }
      ]
    };

    return {
      totals: {
        budget: totalBudget,
        projects: totalProjects,
        published: publishedProjects,
        draft: draftProjects,
        lots: totalLots,
        items: totalItems
      },
      averages: {
        projectValue: avgProjectValue,
        lotsPerProject: avgLotsPerProject,
        itemsPerLot: avgItemsPerLot,
        publishedPercentage: publishedPercentage
      },
      charts: {
        monthlyBudget: monthlyBudgetData,
        monthlyProjects: monthlyProjectsData,
        topSuppliers: topSuppliersData
      },
      timeRange: {
        year: currentYear,
        startDate: `${currentYear}-01-01`,
        endDate: `${currentYear}-12-31`
      }
    };
  };

  const getMockDashboardData = () => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const currentYear = new Date().getFullYear();
    
    return {
      totals: {
        budget: 578400000, 
        projects: 24,
        published: 18,
        draft: 6,
        lots: 48,
        items: 192
      },
      averages: {
        projectValue: 24100000, 
        lotsPerProject: 2,
        itemsPerLot: 4,
        publishedPercentage: 75
      },
      charts: {
        monthlyBudget: {
          labels: months,
          datasets: [{
            label: 'Budget Mensuel (Millions DA)',
            data: [45, 52, 38, 64, 72, 58, 65, 78, 85, 92, 88, 95],
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4
          }]
        },
        monthlyProjects: {
          labels: months,
          datasets: [
            {
              label: 'Projets Créés',
              data: [8, 12, 7, 15, 18, 14, 16, 20, 22, 19, 17, 24],
              backgroundColor: 'rgba(16, 185, 129, 0.9)'
            },
            {
              label: 'Projets Publiés',
              data: [6, 9, 5, 12, 14, 11, 13, 16, 18, 15, 14, 20],
              backgroundColor: 'rgba(139, 92, 246, 0.9)'
            }
          ]
        },
        topSuppliers: {
          labels: ['Fournisseur A', 'Fournisseur B', 'Fournisseur C'],
          datasets: [{
            data: [42, 28, 30],
            backgroundColor: [
              'rgba(59, 130, 246, 0.9)',
              'rgba(16, 185, 129, 0.9)',
              'rgba(139, 92, 246, 0.9)'
            ]
          }]
        }
      },
      timeRange: {
        year: currentYear,
        startDate: `${currentYear}-01-01`,
        endDate: `${currentYear}-12-31`
      }
    };
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000000) {
      return (amount / 1000000000).toFixed(2) + ' milliard DA';
    } else if (amount >= 1000000) {
      return (amount / 1000000).toFixed(2) + ' million DA';
    } else if (amount >= 1000) {
      return (amount / 1000).toFixed(2) + ' mille DA';
    }
    return new Intl.NumberFormat('fr-DZ').format(amount) + ' DA';
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#111827',
        bodyColor: '#4B5563',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (label.includes('Budget') || label.includes('DA')) {
                label += `${context.parsed.y.toLocaleString('fr-DZ')}M DA`;
              } else {
                label += context.parsed.y.toLocaleString('fr-DZ');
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
            return value.toLocaleString('fr-DZ');
          }
        }
      }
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

  const performanceMetrics = dashboardData ? [
    {
      title: 'Budget Total Alloué',
      value: formatCurrency(dashboardData.totals.budget),
      change: '+15.2%',
      trend: 'up',
      icon: <DollarSign className="w-5 h-5" />,
      color: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Projets Actifs',
      value: dashboardData.totals.projects.toString(),
      change: '+8.3%',
      trend: 'up',
      icon: <Package className="w-5 h-5" />,
      color: 'bg-emerald-50',
      textColor: 'text-emerald-600'
    },
    {
      title: 'Taux de Publication',
      value: `${dashboardData.averages.publishedPercentage.toFixed(1)}%`,
      change: '+6.7%',
      trend: 'up',
      icon: <FileText className="w-5 h-5" />,
      color: 'bg-purple-50',
      textColor: 'text-purple-600'
    },
    {
      title: 'Lots Moyens/Projet',
      value: dashboardData.averages.lotsPerProject.toFixed(1),
      change: '+12.4%',
      trend: 'up',
      icon: <BookOpen className="w-5 h-5" />,
      color: 'bg-orange-50',
      textColor: 'text-orange-600'
    }
  ] : [];

  const topSuppliers = [
    {
      id: 1,
      name: 'Groupe Cevital BTP',
      projects: 15,
      totalAmount: '450.2M DA',
      rating: 4.8,
      change: '+12%',
      category: ' Construction',
      university: 'Université Hassiba Benbouali - Chlef'
    },
    {
      id: 2,
      name: 'TechSolutions Algérie',
      projects: 10,
      totalAmount: '320.7M DA',
      rating: 4.6,
      change: '+8%',
      category: 'Construction',
      university: 'Université Hassiba Benbouali - Chlef'
    },
    {
      id: 3,
      name: 'Laboratoire Scientifique SARL',
      projects: 8,
      totalAmount: '285.5M DA',
      rating: 4.7,
      change: '+15%',
      category: 'Construction',
      university: 'Université Hassiba Benbouali - Chlef'
    }
  ];



  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Chargement des données de tableau de bord...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50/50">
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">Tableau de Bord</h1>
                </div>
              </div>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-8 py-12">
            <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-emerald-50/10">
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-8 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
              <div>
                <div className="flex items-center mb-3">
                  <div className="w-10 h-10 bg-blue-800 rounded-xl flex items-center justify-center mr-3">
                    <School className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Tableau de Bord des Marchés Universitaires</h1>
                    <p className="text-gray-600 text-sm mt-1">Système de Gestion des Procédures de Consultation - Ministère de l'Enseignement Supérieur</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 mt-4 lg:mt-0">
                <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-2 shadow-sm">
                  <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                  <span className="text-sm font-medium text-gray-700">
                    Année Universitaire {dashboardData.timeRange.year}/{dashboardData.timeRange.year + 1}
                  </span>
                </div>
              </div>
            </div>
            
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {performanceMetrics.map((metric, index) => (
              <div 
                key={index} 
                className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <div className={`p-3 rounded-xl ${metric.color}`}>
                    <div className={metric.textColor}>
                      {metric.icon}
                    </div>
                  </div>
                  <div className={`flex items-center text-sm font-medium px-3 py-1 rounded-full ${
                    metric.trend === 'up' 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : 'bg-amber-50 text-amber-700'
                  }`}>
                    {metric.trend === 'up' ? (
                      <TrendingUpIcon className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDownIcon className="w-4 h-4 mr-1" />
                    )}
                    {metric.change}
                  </div>
                </div>
                
                <div className="mb-1 relative z-10">
                  <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                  <div className="text-sm text-gray-600">{metric.title}</div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100 relative z-10">
                  <div className="text-xs text-gray-500">
                    <span className="font-medium">Mise à jour:</span> {new Date().toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
            ))}
          </div>


          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Évolution du Budget Mensuel</h2>
                  <p className="text-gray-600 text-sm">Allocation budgétaire par mois (en millions DA)</p>
                </div>
              </div>
              
              <div className="h-80">
                <Line
                  ref={chartRef1}
                  data={dashboardData.charts.monthlyBudget}
                  options={chartOptions}
                />
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-gray-900">Budget total {dashboardData.timeRange.year}:</span> {formatCurrency(dashboardData.totals.budget)}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Activité des Projets</h2>
                  <p className="text-gray-600 text-sm">Création et publication de projets par mois</p>
                </div>
                <div className="flex items-center space-x-2">
                </div>
              </div>
              
              <div className="h-80">
                <Bar
                  ref={chartRef2}
                  data={dashboardData.charts.monthlyProjects}
                  options={barChartOptions}
                />
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-gray-900">Taux de publication {dashboardData.timeRange.year}:</span> {dashboardData.averages.publishedPercentage.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Principaux Fournisseurs</h2>
                  <p className="text-gray-600 text-sm">Fournisseurs les plus actifs dans les marchés universitaires</p>
                </div>
                <button className="text-blue-600 text-sm font-medium hover:text-blue-800 flex items-center">
                  Tous les fournisseurs
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
              
              <div className="space-y-4">
                {topSuppliers.map((supplier) => (
                  <div 
                    key={supplier.id}
                    className="flex items-center p-4 rounded-xl border border-gray-100 hover:bg-gray-50/50 transition-all hover:border-blue-200 group"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center mr-4">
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
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <span className="mr-4">{supplier.projects} marchés</span>
                        <span>{supplier.totalAmount}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-xs font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded-full mr-2">
                          {supplier.category}
                        </span>
                        <span className="text-xs text-gray-500">{supplier.university}</span>
                      </div>
                    </div>
                    
                    <div className="ml-4 text-right">
                      <div className={`text-sm font-medium px-3 py-1 rounded-full ${
                        supplier.change.startsWith('+') 
                          ? 'bg-emerald-50 text-emerald-700' 
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {supplier.change}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">croissance</div>
                    </div>
                    
                    <button className="ml-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100 rounded-xl">
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Répartition des Marchés</h2>
                  <p className="text-gray-600 text-sm">Répartition par catégorie de fournisseur</p>
                </div>
                
                <div className="h-64 mb-6">
                  <Doughnut
                    ref={chartRef3}
                    data={dashboardData.charts.topSuppliers}
                    options={doughnutOptions}
                  />
                </div>
                
                <div className="space-y-3">
                  {topSuppliers.map((supplier, index) => (
                    <div key={supplier.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-3"
                          style={{ 
                            backgroundColor: dashboardData.charts.topSuppliers.datasets[0].backgroundColor[index] 
                          }}
                        />
                        <span className="text-sm text-gray-700 truncate">{supplier.name}</span>
                      </div>
                      <div className="text-sm font-semibold text-gray-900">
                        {dashboardData.charts.topSuppliers.datasets[0].data[index]}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      <style jsx>{`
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
        
        .gradient-border {
          position: relative;
          border: double 2px transparent;
          border-radius: 1rem;
          background-image: linear-gradient(white, white), 
                            linear-gradient(to right, #3b82f6, #8b5cf6);
          background-origin: border-box;
          background-clip: content-box, border-box;
        }
      `}</style>
    </Layout>
  );
};

const Refresh = (props) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

export default Dashboard;