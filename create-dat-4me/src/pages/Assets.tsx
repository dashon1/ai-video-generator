import { useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import { Upload, Search, Filter, Image as ImageIcon, Video, Music, FileText } from 'lucide-react';

export default function Assets() {
  const [selectedType, setSelectedType] = useState<'all' | 'image' | 'video' | 'audio' | 'document'>('all');

  const types = [
    { id: 'all' as const, name: 'All Assets', icon: FileText },
    { id: 'image' as const, name: 'Images', icon: ImageIcon },
    { id: 'video' as const, name: 'Videos', icon: Video },
    { id: 'audio' as const, name: 'Audio', icon: Music },
    { id: 'document' as const, name: 'Documents', icon: FileText },
  ];

  const assets = [
    { id: '1', name: 'Hero Banner.jpg', type: 'image', size: '2.4 MB', date: '2024-11-01' },
    { id: '2', name: 'Product Video.mp4', type: 'video', size: '45.2 MB', date: '2024-11-02' },
    { id: '3', name: 'Background Music.mp3', type: 'audio', size: '8.7 MB', date: '2024-10-30' },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Assets
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your media files and documents
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors">
            <Upload className="h-5 w-5" />
            Upload Files
          </button>
        </div>

        {/* Type Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {types.map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                  selectedType === type.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-5 w-5" />
                {type.name}
              </button>
            );
          })}
        </div>

        {/* Assets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center">
                {asset.type === 'image' && <ImageIcon className="h-12 w-12 text-gray-400" />}
                {asset.type === 'video' && <Video className="h-12 w-12 text-gray-400" />}
                {asset.type === 'audio' && <Music className="h-12 w-12 text-gray-400" />}
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 dark:text-white truncate mb-1">
                  {asset.name}
                </h3>
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>{asset.size}</span>
                  <span>{asset.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
