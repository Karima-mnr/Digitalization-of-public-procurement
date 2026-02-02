// admin/offres/en-cours/components/StatsBar.jsx
import React from 'react';
import { BarChart3, Users, FileText, Clock } from 'lucide-react';

const StatsBar = ({ projects }) => {
  const calculateStats = () => {
    const totalProjects = projects.length;
    const totalOffers = projects.reduce((sum, project) => sum + (project.offers?.length || 0), 0);
    const totalFournisseurs = new Set(
      projects.flatMap(project => 
        project.offers?.map(offer => offer.fournisseurId) || []
      )
    ).size;
    
    const activeDays = projects
      .map(p => {
        const deadline = new Date(p.submissionDeadline);
        const today = new Date();
        return Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
      })
      .filter(days => days > 0);
    
    const avgDaysRemaining = activeDays.length > 0 
      ? Math.floor(activeDays.reduce((a, b) => a + b, 0) / activeDays.length)
      : 0;

    return { totalProjects, totalOffers, totalFournisseurs, avgDaysRemaining };
  };

  const stats = calculateStats();

  const statItems = [
    {
      label: 'Projets Actifs',
      value: stats.totalProjects,
      icon: <FileText className="w-5 h-5" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Offres Reçues',
      value: stats.totalOffers,
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      label: 'Fournisseurs',
      value: stats.totalFournisseurs,
      icon: <Users className="w-5 h-5" />,
      color: 'text-violet-600',
      bgColor: 'bg-violet-50'
    },
    {
      label: 'Jours Moyens Restants',
      value: stats.avgDaysRemaining,
      icon: <Clock className="w-5 h-5" />,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statItems.map((stat, index) => (
        <div key={index} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
              <div className={stat.color}>
                {stat.icon}
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
          </div>
          <div className="text-sm text-gray-600">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsBar;