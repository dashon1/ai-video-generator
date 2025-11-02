import { useState } from 'react';
import {
  FileText,
  MapPin,
  Users,
  Eye,
  Upload,
  CheckCircle2,
  Circle,
  Clock
} from 'lucide-react';

interface Stage {
  id: string;
  name: string;
  type: 'pre_production' | 'script' | 'location' | 'team' | 'review' | 'publishing';
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  progress: number;
  order: number;
}

const stages: Stage[] = [
  { id: '1', name: 'Pre-Production', type: 'pre_production', status: 'completed', progress: 100, order: 1 },
  { id: '2', name: 'Script', type: 'script', status: 'completed', progress: 100, order: 2 },
  { id: '3', name: 'Location', type: 'location', status: 'in_progress', progress: 65, order: 3 },
  { id: '4', name: 'Team', type: 'team', status: 'pending', progress: 0, order: 4 },
  { id: '5', name: 'Review', type: 'review', status: 'pending', progress: 0, order: 5 },
  { id: '6', name: 'Publishing', type: 'publishing', status: 'pending', progress: 0, order: 6 },
];

const stageIcons = {
  pre_production: FileText,
  script: FileText,
  location: MapPin,
  team: Users,
  review: Eye,
  publishing: Upload,
};

const stageColors = {
  completed: 'bg-green-500 text-white',
  in_progress: 'bg-indigo-600 text-white',
  pending: 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400',
  skipped: 'bg-gray-300 dark:bg-slate-600 text-gray-500',
};

export default function WorkflowTimeline() {
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);

  const getStageIcon = (type: Stage['type']) => {
    const Icon = stageIcons[type];
    return <Icon className="h-5 w-5" />;
  };

  const getStatusIcon = (status: Stage['status']) => {
    if (status === 'completed') return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    if (status === 'in_progress') return <Clock className="h-5 w-5 text-indigo-600 animate-pulse" />;
    return <Circle className="h-5 w-5 text-gray-400" />;
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Workflow Timeline
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Track your content production progress across all stages
        </p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Progress Line */}
        <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200 dark:bg-slate-700">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${(stages.filter(s => s.status === 'completed').length / stages.length) * 100}%` }}
          />
        </div>

        {/* Stages */}
        <div className="relative flex justify-between">
          {stages.map((stage, index) => (
            <div
              key={stage.id}
              className="flex flex-col items-center cursor-pointer group"
              onClick={() => setSelectedStage(stage)}
            >
              {/* Stage Icon */}
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
                  stageColors[stage.status]
                } group-hover:scale-110 group-hover:shadow-lg relative z-10`}
              >
                {getStageIcon(stage.type)}
              </div>

              {/* Stage Name */}
              <div className="mt-3 text-center">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {stage.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {stage.progress}%
                </p>
              </div>

              {/* Progress Bar */}
              {stage.status !== 'pending' && (
                <div className="mt-2 w-20 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${stage.progress}%` }}
                  />
                </div>
              )}

              {/* Connection Line */}
              {index < stages.length - 1 && (
                <div className="absolute top-8 left-1/2 w-full h-1" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stage Details */}
      {selectedStage && (
        <div className="mt-8 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {getStatusIcon(selectedStage.status)}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {selectedStage.name}
              </h3>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              selectedStage.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
              selectedStage.status === 'in_progress' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' :
              'bg-gray-100 dark:bg-slate-600 text-gray-700 dark:text-gray-300'
            }`}>
              {selectedStage.status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {selectedStage.status === 'completed' && 'This stage has been completed successfully.'}
            {selectedStage.status === 'in_progress' && `Currently in progress at ${selectedStage.progress}% completion.`}
            {selectedStage.status === 'pending' && 'This stage is waiting to be started.'}
          </p>
        </div>
      )}
    </div>
  );
}
