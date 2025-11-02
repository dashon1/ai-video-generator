import MainLayout from '../components/layout/MainLayout';
import { UserPlus } from 'lucide-react';

export default function Team() {
  const members = [
    { id: '1', name: 'Sarah Chen', role: 'Creative Director', avatar: 'SC', status: 'online' },
    { id: '2', name: 'Mike Johnson', role: 'Video Editor', avatar: 'MJ', status: 'online' },
    { id: '3', name: 'Emily Davis', role: 'Designer', avatar: 'ED', status: 'away' },
    { id: '4', name: 'Alex Kim', role: 'Content Writer', avatar: 'AK', status: 'offline' },
  ];

  const getStatusColor = (status: string) => {
    if (status === 'online') return 'bg-green-500';
    if (status === 'away') return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Team
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your team members and collaborators
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors">
            <UserPlus className="h-5 w-5" />
            Invite Member
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member) => (
            <div
              key={member.id}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6"
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xl font-bold">
                    {member.avatar}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white dark:border-slate-800 ${getStatusColor(member.status)}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {member.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {member.role}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 capitalize mt-1">
                    {member.status}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
