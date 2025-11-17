import React, { useEffect, useState } from 'react';
import {
  Users,
  GraduationCap,
  Briefcase,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Wrench,
  AlertCircle
} from 'lucide-react';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardStats } from '@/types/api';

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (err: any) {
        console.error('Failed to fetch dashboard stats:', err);
        setError(err.response?.data?.message || 'Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const mainStats = [
    {
      label: 'Total Users',
      value: stats.users.total.toLocaleString(),
      change: `+${stats.users.new_this_month}`,
      trend: 'up',
      icon: Users,
      color: 'blue'
    },
    {
      label: 'Active Enrollments',
      value: stats.enrollments.active.toLocaleString(),
      change: `${stats.enrollments.total} total`,
      trend: 'up',
      icon: GraduationCap,
      color: 'green'
    },
    {
      label: 'Total Revenue',
      value: `$${(parseFloat(stats.enrollments.revenue.toString()) + parseFloat(stats.bookings.revenue.toString())).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: 'All time',
      trend: 'up',
      icon: DollarSign,
      color: 'purple'
    },
    {
      label: 'Pending Applications',
      value: stats.applications.pending.toLocaleString(),
      change: `${stats.applications.total} total`,
      trend: stats.applications.pending > 0 ? 'up' : 'down',
      icon: FileText,
      color: 'orange'
    }
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'enrollment',
      user: 'John Doe',
      action: 'enrolled in "90 Days Become UX Designer"',
      time: '2 minutes ago',
      status: 'success'
    },
    {
      id: 2,
      type: 'application',
      user: 'Sarah Johnson',
      action: 'applied for "Senior Product Designer"',
      time: '15 minutes ago',
      status: 'pending'
    },
    {
      id: 3,
      type: 'booking',
      user: 'Mike Wilson',
      action: 'booked "Business Strategy Consulting"',
      time: '1 hour ago',
      status: 'success'
    },
    {
      id: 4,
      type: 'message',
      user: 'Emily Brown',
      action: 'sent a contact message',
      time: '2 hours ago',
      status: 'pending'
    },
    {
      id: 5,
      type: 'enrollment',
      user: 'David Lee',
      action: 'enrolled in "Learn React Javascript Framework"',
      time: '3 hours ago',
      status: 'success'
    }
  ];

  const quickStats = [
    { label: 'Enrollments', value: stats.enrollments.total, icon: GraduationCap, color: 'blue' },
    { label: 'Bookings', value: stats.bookings.total, icon: Wrench, color: 'green' },
    { label: 'Applications', value: stats.applications.total, icon: Briefcase, color: 'purple' },
    { label: 'Messages', value: stats.messages.total, icon: MessageSquare, color: 'orange' }
  ];

  const topTutorials = [
    { id: 1, title: '90 Days Become UX Designer', enrollments: 245, revenue: '$29,400' },
    { id: 2, title: 'Learn React Javascript Framework', enrollments: 198, revenue: '$15,840' },
    { id: 3, title: 'Full Tutorial Design System', enrollments: 156, revenue: '$18,720' },
    { id: 4, title: 'How To Get A Peaceful Mind', enrollments: 142, revenue: '$11,360' },
    { id: 5, title: 'Easy Understand Accountant', enrollments: 98, revenue: '$11,760' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getColorClasses = (color: string) => {
    const colors: {[key: string]: string} = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      orange: 'bg-orange-100 text-orange-600'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, Admin! Here's what's happening today.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Last 3 months</option>
            <option>Last year</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainStats.map((stat, index) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;
          return (
            <div key={index} className="bg-white rounded-2xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${getColorClasses(stat.color)} flex items-center justify-center`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center space-x-1 text-sm font-semibold ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendIcon className="w-4 h-4" />
                  <span>{stat.change}</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg ${getColorClasses(stat.color)} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-600">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Activities</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 font-bold text-sm">
                        {activity.user.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-900">
                        <span className="font-semibold">{activity.user}</span> {activity.action}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{activity.time}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${getStatusColor(activity.status)}`}>
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-200">
            <button className="w-full text-center text-sm font-semibold text-blue-600 hover:text-blue-700 py-2">
              View All Activities
            </button>
          </div>
        </div>

        {/* Top Tutorials */}
        <div className="bg-white rounded-2xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Top Tutorials</h2>
          </div>
          <div className="p-6 space-y-4">
            {topTutorials.map((tutorial, index) => (
              <div key={tutorial.id} className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{tutorial.title}</p>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-xs text-gray-600">{tutorial.enrollments} students</span>
                    <span className="text-xs font-semibold text-green-600">{tutorial.revenue}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Enrollment Status</h3>
            <GraduationCap className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-600">Active</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.enrollments.active}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-600">Revenue</span>
              </div>
              <span className="text-sm font-bold text-gray-900">${parseFloat(stats.enrollments.revenue.toString()).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-600">Total</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.enrollments.total}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Job Applications</h3>
            <Briefcase className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-gray-600">Pending Review</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.applications.pending}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-600">Total</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.applications.total}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-600">Processed</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.applications.total - stats.applications.pending}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Service Bookings</h3>
            <Wrench className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-gray-600">Upcoming</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.bookings.upcoming}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-600">Revenue</span>
              </div>
              <span className="text-sm font-bold text-gray-900">${parseFloat(stats.bookings.revenue.toString()).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Wrench className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-600">Total</span>
              </div>
              <span className="text-sm font-bold text-gray-900">{stats.bookings.total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
