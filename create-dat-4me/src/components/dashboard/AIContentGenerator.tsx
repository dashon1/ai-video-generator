import { useState } from 'react';
import { Sparkles, Image, Video, Music, Wand2, Download, RefreshCw } from 'lucide-react';

interface GenerationRequest {
  type: 'image' | 'video' | 'audio';
  prompt: string;
  style?: string;
  quality: 'draft' | 'standard' | 'high';
}

export default function AIContentGenerator() {
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'audio'>('image');
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedItems, setGeneratedItems] = useState<any[]>([]);

  const handleGenerate = async () => {
    setGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      const newItem = {
        id: Date.now(),
        type: activeTab,
        prompt: prompt,
        url: `https://via.placeholder.com/400x300?text=${activeTab}+generated`,
        timestamp: new Date().toISOString()
      };
      setGeneratedItems([newItem, ...generatedItems]);
      setGenerating(false);
      setPrompt('');
    }, 3000);
  };

  const tabs = [
    { id: 'image' as const, name: 'Image', icon: Image },
    { id: 'video' as const, name: 'Video', icon: Video },
    { id: 'audio' as const, name: 'Audio', icon: Music },
  ];

  const suggestions = {
    image: ['Professional headshot', 'Modern logo design', 'Abstract background', 'Product mockup'],
    video: ['Intro animation', 'Product showcase', 'Transition effects', 'Social media clip'],
    audio: ['Background music', 'Voiceover', 'Sound effects', 'Podcast intro'],
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            AI Content Generator
          </h2>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Create professional content with AI-powered generation
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 p-1 bg-gray-100 dark:bg-slate-700 rounded-lg">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-all ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Prompt Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Describe what you want to create
        </label>
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`E.g., "${suggestions[activeTab][0]}"`}
            className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white resize-none"
            rows={3}
          />
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || generating}
            className="absolute right-2 bottom-2 p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
          >
            {generating ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <Wand2 className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Suggestions */}
      <div className="mb-6">
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick suggestions:</p>
        <div className="flex flex-wrap gap-2">
          {suggestions[activeTab].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setPrompt(suggestion)}
              className="px-3 py-1.5 text-xs bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 rounded-full transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Generated Items */}
      {generatedItems.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Recently Generated
          </h3>
          <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
            {generatedItems.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="group relative bg-gray-50 dark:bg-slate-700/50 rounded-lg overflow-hidden"
              >
                <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 flex items-center justify-center">
                  {activeTab === 'image' && <Image className="h-12 w-12 text-indigo-400" />}
                  {activeTab === 'video' && <Video className="h-12 w-12 text-indigo-400" />}
                  {activeTab === 'audio' && <Music className="h-12 w-12 text-indigo-400" />}
                </div>
                <div className="p-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {item.prompt}
                  </p>
                </div>
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button className="p-2 bg-white dark:bg-slate-800 rounded-lg hover:scale-110 transition-transform">
                    <Download className="h-4 w-4 text-gray-700 dark:text-gray-300" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {generating && (
        <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 border-4 border-indigo-200 dark:border-indigo-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-indigo-600 dark:border-t-indigo-400 rounded-full animate-spin"></div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Generating your {activeTab}...
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                This may take a few seconds
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
