import { useState, useEffect } from 'react';
import { Users, Circle, MessageSquare, Edit3, Eye } from 'lucide-react';

interface Activity {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  type: 'edit' | 'comment' | 'view' | 'update';
}

interface Collaborator {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'away' | 'offline';
  currentActivity: string;
}

const mockCollaborators: Collaborator[] = [
  { id: '1', name: 'Sarah Chen', avatar: 'SC', status: 'online', currentActivity: 'Editing script' },
  { id: '2', name: 'Mike Johnson', avatar: 'MJ', status: 'online', currentActivity: 'Reviewing assets' },
  { id: '3', name: 'Emily Davis', avatar: 'ED', status: 'away', currentActivity: 'Last seen 10m ago' },
  { id: '4', name: 'Alex Kim', avatar: 'AK', status: 'online', currentActivity: 'Uploading media' },
];

const mockActivities: Activity[] = [
  { id: '1', user: 'Sarah Chen', action: 'updated the project brief', timestamp: '2 minutes ago', type: 'edit' },
  { id: '2', user: 'Mike Johnson', action: 'commented on the video draft', timestamp: '5 minutes ago', type: 'comment' },
  { id: '3', user: 'Emily Davis', action: 'uploaded 3 new images', timestamp: '10 minutes ago', type: 'update' },
  { id: '4', user: 'Alex Kim', action: 'viewed the timeline', timestamp: '15 minutes ago', type: 'view' },
];

const activityIcons = {
  edit: Edit3,
  comment: MessageSquare,
  view: Eye,
  update: Circle,
};

export default function CollaborationDashboard() {
  const [activities, setActivities] = useState<Activity[]>(mockActivities);
  const [newActivity, setNewActivity] = useState(false);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setNewActivity(true);
      setTimeout(() => setNewActivity(false), 1000);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: Collaborator['status']) => {
    if (status === 'online') return 'bg-green-500';
    if (status === 'away') return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Team Collaboration
          </h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Live</span>
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Real-time team activity and collaboration
        </p>
      </div>

      {/* Active Collaborators */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
          Active Now ({mockCollaborators.filter(c => c.status === 'online').length})
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {mockCollaborators.map((collaborator) => (
            <div
              key={collaborator.id}
              className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-medium">
                  {collaborator.avatar}
                </div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 ${getStatusColor(collaborator.status)}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {collaborator.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {collaborator.currentActivity}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
          Recent Activity
        </h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {activities.map((activity, index) => {
            const Icon = activityIcons[activity.type];
            return (
              <div
                key={activity.id}
                className={`flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ${
                  index === 0 && newActivity
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 scale-105'
                    : 'bg-gray-50 dark:bg-slate-700/50'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-600 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">
                    <span className="font-medium">{activity.user}</span> {activity.action}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {activity.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Pulse */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Team Productivity</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Last 24 hours</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">87%</p>
            <p className="text-xs text-green-600 dark:text-green-400">+12% from yesterday</p>
          </div>
        </div>
      </div>
    </div>
  );
}
