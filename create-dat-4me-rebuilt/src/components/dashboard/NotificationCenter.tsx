import { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Clock,
  AlertCircle,
  MessageSquare,
  FileText,
  X
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'task' | 'review' | 'mention' | 'system' | 'deadline';
  title: string;
  message: string;
  timestamp: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isRead: boolean;
  actionUrl?: string;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'task',
    title: 'New task assigned',
    message: 'Sarah Chen assigned you "Review video draft"',
    timestamp: '5 minutes ago',
    priority: 'high',
    isRead: false
  },
  {
    id: '2',
    type: 'mention',
    title: 'Mentioned in comment',
    message: 'Mike Johnson mentioned you in "Brand Campaign 2024"',
    timestamp: '1 hour ago',
    priority: 'normal',
    isRead: false
  },
  {
    id: '3',
    type: 'deadline',
    title: 'Deadline approaching',
    message: 'Project "Social Media Pack" due in 2 days',
    timestamp: '3 hours ago',
    priority: 'urgent',
    isRead: true
  },
  {
    id: '4',
    type: 'review',
    title: 'Review approved',
    message: 'Your design submission was approved',
    timestamp: '1 day ago',
    priority: 'normal',
    isRead: true
  },
];

const typeIcons = {
  task: FileText,
  review: CheckCheck,
  mention: MessageSquare,
  system: Bell,
  deadline: Clock,
};

const priorityColors = {
  low: 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400',
  normal: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  high: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  urgent: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
};

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Bell className="h-6 w-6 text-gray-900 dark:text-white" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-medium rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              Mark all as read
            </button>
          )}
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Stay updated with your projects and team
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4 p-1 bg-gray-100 dark:bg-slate-700 rounded-lg">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'all'
              ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'unread'
              ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredNotifications.length === 0 ? (
          <div className="py-8 text-center">
            <Bell className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No notifications</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const Icon = typeIcons[notification.type];
            return (
              <div
                key={notification.id}
                className={`group relative p-4 rounded-lg transition-all ${
                  notification.isRead
                    ? 'bg-gray-50 dark:bg-slate-700/50'
                    : 'bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-600 dark:border-indigo-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    priorityColors[notification.priority]
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {notification.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                          {notification.timestamp}
                        </p>
                      </div>
                      <button
                        onClick={() => removeNotification(notification.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded transition-opacity"
                      >
                        <X className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mt-2"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
