import { TrendingUp } from 'lucide-react'

export function Analytics() {
  const metrics = [
    { name: 'Overall Completion', value: 73, color: 'bg-indigo-600' },
    { name: 'Task Completion Rate', value: 87, color: 'bg-green-600' },
    { name: 'Team Productivity', value: 92, color: 'bg-blue-600' },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Performance metrics and insights
        </p>
      </div>

      {/* Productivity Metric */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Team Productivity
          </h2>
          <div className="flex items-center space-x-2 text-green-600">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm font-medium">+12% from yesterday</span>
          </div>
        </div>
        <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">87%</div>
        <p className="text-gray-600 dark:text-gray-400 text-sm">Last 24 hours</p>
      </div>

      {/* Project Analytics */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Project Analytics
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
          Performance metrics and insights
        </p>

        <div className="space-y-6">
          {metrics.map((metric, index) => (
            <div key={index}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {metric.name}
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {metric.value}%
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`${metric.color} h-2 rounded-full transition-all duration-500`}
                  style={{ width: `${metric.value}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tasks Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Total Tasks
          </h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">156</p>
          <p className="text-sm text-green-600 mt-2">+24% vs last week</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Completed
          </h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">128</p>
          <p className="text-sm text-green-600 mt-2">+18% vs last week</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            In Progress
          </h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">28</p>
          <p className="text-sm text-blue-600 mt-2">Active now</p>
        </div>
      </div>
    </div>
  )
}
