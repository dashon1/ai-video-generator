import { Bell, Moon, Sun, RefreshCw } from 'lucide-react'

interface HeaderProps {
  darkMode: boolean
  onToggleDarkMode: () => void
}

export function Header({ darkMode, onToggleDarkMode }: HeaderProps) {
  return (
    <header className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-8 py-4`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="text-indigo-600 hover:text-indigo-700 font-medium">
            Get Started
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleDarkMode}
            className={`p-2 rounded-lg transition-colors ${
              darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            className={`p-2 rounded-lg transition-colors relative ${
              darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <RefreshCw className="w-5 h-5" />
          </button>

          <button
            className={`p-2 rounded-lg transition-colors relative ${
              darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
              D
            </div>
            <div className={darkMode ? 'text-gray-200' : 'text-gray-900'}>
              <p className="text-sm font-medium">Dashon</p>
              <p className="text-xs text-gray-500">Team Member</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
