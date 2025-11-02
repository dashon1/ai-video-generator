import MainLayout from '../components/layout/MainLayout';
import WorkflowTimeline from '../components/dashboard/WorkflowTimeline';
import CollaborationDashboard from '../components/dashboard/CollaborationDashboard';
import AIContentGenerator from '../components/dashboard/AIContentGenerator';
import NotificationCenter from '../components/dashboard/NotificationCenter';
import { BarChart3, TrendingUp, Users, FolderKanban, CheckCircle2, Clock } from 'lucide-react';

export default function Dashboard() {
  const stats = [
    { name: 'Active Projects', value: '12', change: '+2', icon: FolderKanban, color: 'bg-indigo-500' },
    { name: 'Completed Tasks', value: '48', change: '+12', icon: CheckCircle2, color: 'bg-green-500' },
    { name: 'Team Members', value: '24', change: '+3', icon: Users, color: 'bg-purple-500' },
    { name: 'Pending Reviews', value: '8', change: '-2', icon: Clock, color: 'bg-orange-500' },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Here's what's happening with your projects today
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.name} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <span className={`text-sm font-medium ${
                    stat.change.startsWith('+') 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stat.value}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.name}
                </p>
              </div>
            );
          })}
        </div>

        {/* Main Content Grid - Unique Elements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Interactive Workflow Timeline */}
          <div className="lg:col-span-2">
            <WorkflowTimeline />
          </div>

          {/* 2. Real-time Collaboration Dashboard */}
          <CollaborationDashboard />

          {/* 3. AI Content Generator */}
          <AIContentGenerator />

          {/* 5. Smart Notification Center */}
          <NotificationCenter />

          {/* Analytics Preview */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Project Analytics
                </h2>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Performance metrics and insights
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Overall Completion
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">73%</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 w-[73%]" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Task Completion Rate
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">87%</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 w-[87%]" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Team Productivity
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">92%</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[92%]" />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">This Week</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">156</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">Tasks completed</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Trending</p>
                  <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-2xl font-bold">+24%</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-500">vs last week</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
