import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Briefcase,
  MessageSquare,
  DollarSign,
  FileText,
  BookOpen,
  Calendar
} from 'lucide-react';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardStats } from '@/types/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getStats();
      setStats(data);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." fullScreen={false} />;
  if (error) return <ErrorMessage message={error} onRetry={fetchStats} fullScreen={false} />;
  if (!stats) return null;

  const statCards = [
    {
      label: 'Total Users',
      value: stats.users.total.toString(),
      subtitle: `+${stats.users.new_this_month} this month`,
      icon: Users,
      color: 'blue',
      bgColor: 'bg-blue-500'
    },
    {
      label: 'Active Enrollments',
      value: stats.enrollments.active.toString(),
      subtitle: `$${stats.enrollments.revenue.toFixed(2)} revenue`,
      icon: GraduationCap,
      color: 'green',
      bgColor: 'bg-green-500'
    },
    {
      label: 'Total Enrollments',
      value: stats.enrollments.total.toString(),
      subtitle: 'All time',
      icon: BookOpen,
      color: 'purple',
      bgColor: 'bg-purple-500'
    },
    {
      label: 'Pending Applications',
      value: stats.applications.pending.toString(),
      subtitle: `${stats.applications.total} total`,
      icon: FileText,
      color: 'orange',
      bgColor: 'bg-orange-500'
    },
    {
      label: 'Upcoming Bookings',
      value: stats.bookings.upcoming.toString(),
      subtitle: `$${stats.bookings.revenue.toFixed(2)} revenue`,
      icon: Calendar,
      color: 'indigo',
      bgColor: 'bg-indigo-500'
    },
    {
      label: 'Total Bookings',
      value: stats.bookings.total.toString(),
      subtitle: 'All time',
      icon: Briefcase,
      color: 'pink',
      bgColor: 'bg-pink-500'
    },
    {
      label: 'Unread Messages',
      value: stats.messages.unread.toString(),
      subtitle: `${stats.messages.total} total`,
      icon: MessageSquare,
      color: 'red',
      bgColor: 'bg-red-500'
    },
    {
      label: 'Total Revenue',
      value: `$${(stats.enrollments.revenue + stats.bookings.revenue).toFixed(2)}`,
      subtitle: 'From enrollments & bookings',
      icon: DollarSign,
      color: 'emerald',
      bgColor: 'bg-emerald-500'
    }
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening with your platform.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Overview */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue Breakdown</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Enrollments</p>
                  <p className="text-sm text-gray-600">{stats.enrollments.total} total</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-blue-600">
                ${stats.enrollments.revenue.toFixed(2)}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Bookings</p>
                  <p className="text-sm text-gray-600">{stats.bookings.total} total</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-green-600">
                ${stats.bookings.revenue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Activity Summary</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl">
              <div>
                <p className="font-semibold text-gray-900">New Users This Month</p>
                <p className="text-sm text-gray-600">User growth</p>
              </div>
              <p className="text-2xl font-bold text-purple-600">
                +{stats.users.new_this_month}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
              <div>
                <p className="font-semibold text-gray-900">Pending Applications</p>
                <p className="text-sm text-gray-600">Needs review</p>
              </div>
              <p className="text-2xl font-bold text-orange-600">
                {stats.applications.pending}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
              <div>
                <p className="font-semibold text-gray-900">Unread Messages</p>
                <p className="text-sm text-gray-600">Needs attention</p>
              </div>
              <p className="text-2xl font-bold text-red-600">
                {stats.messages.unread}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
