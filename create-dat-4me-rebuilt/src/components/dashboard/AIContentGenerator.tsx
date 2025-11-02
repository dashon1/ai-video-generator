import { useState, useEffect } from 'react';
import { Sparkles, Image, Video, Music, Wand2, Download, RefreshCw, AlertCircle, Eye } from 'lucide-react';
import { generateImage, generateVideo, generateAudio, getRecentContent, type Asset } from '../../lib/aiService';
import { VoiceInput, TextToSpeechButton, AudioPlayer } from '../voice/VoiceComponents';
import ImagePreviewModal from '../ImagePreviewModal';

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
  const [generatedItems, setGeneratedItems] = useState<Asset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [style, setStyle] = useState<'cinematic' | 'artistic' | 'realistic'>('cinematic');
  const [quality, setQuality] = useState<'draft' | 'standard' | 'high'>('standard');
  const [previewImage, setPreviewImage] = useState<{url: string; name: string; createdAt: string} | null>(null);

  // Load recent content on mount
  useEffect(() => {
    loadRecentContent();
  }, [activeTab]);

  const loadRecentContent = async () => {
    try {
      const content = await getRecentContent({
        assetType: activeTab === 'audio' ? undefined : activeTab,
        limit: 8
      });
      setGeneratedItems(content || []);
    } catch (err) {
      console.warn('Failed to load recent content:', err);
      // Don't show error to user for content loading issues
      setGeneratedItems([]);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);

    try {
      let result;

      if (activeTab === 'image') {
        result = await generateImage({
          prompt,
          style,
          quality
        });
      } else if (activeTab === 'video') {
        result = await generateVideo({
          prompt,
          duration: 5
        });
      } else if (activeTab === 'audio') {
        result = await generateAudio({
          text: prompt,
          voice: 'alloy',
          type: 'voiceover'
        });
      }

      // Reload content after successful generation
      await loadRecentContent();
      setPrompt('');
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Failed to generate content');
      
      // Clear error after 5 seconds
      setTimeout(() => {
        setError(null);
      }, 5000);
    } finally {
      setGenerating(false);
    }
  };

  const tabs = [
    { id: 'image' as const, name: 'Image', icon: Image },
    { id: 'video' as const, name: 'Video', icon: Video },
    { id: 'audio' as const, name: 'Audio', icon: Music },
  ];

  const suggestions = {
    image: [
      'AI robot awakening in a futuristic lab',
      'Neural network visualization',
      'Digital consciousness emerging',
      'Cyborg character portrait'
    ],
    video: [
      'AI entity coming to life',
      'Digital transformation sequence',
      'Consciousness awakening',
      'Futuristic AI interface'
    ],
    audio: ['Background music', 'Voiceover', 'Sound effects', 'Podcast intro'],
  };

  const styles = [
    { value: 'cinematic' as const, label: 'Cinematic' },
    { value: 'artistic' as const, label: 'Artistic' },
    { value: 'realistic' as const, label: 'Realistic' }
  ];

  const qualities = [
    { value: 'draft' as const, label: 'Draft' },
    { value: 'standard' as const, label: 'Standard' },
    { value: 'high' as const, label: 'High Quality' }
  ];

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleVoiceTranscript = (transcript: string) => {
    setPrompt(transcript);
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
            className="w-full px-4 py-3 pr-24 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white resize-none"
            rows={3}
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-2">
            <VoiceInput 
              onTranscriptChange={handleVoiceTranscript}
            />
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || generating}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
            >
              {generating ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Wand2 className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Style and Quality Controls for Image */}
      {activeTab === 'image' && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Style
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              {styles.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quality
            </label>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              {qualities.map((q) => (
                <option key={q.value} value={q.value}>{q.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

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
          <div className={`grid ${activeTab === 'audio' ? 'grid-cols-1' : 'grid-cols-2'} gap-3 max-h-96 overflow-y-auto`}>
            {generatedItems.slice(0, activeTab === 'audio' ? 6 : 4).map((item) => (
              <div
                key={item.id}
                className={`group relative bg-gray-50 dark:bg-slate-700/50 rounded-lg overflow-hidden cursor-pointer ${
                  item.asset_type === 'audio' ? 'p-3' : ''
                }`}
              >
                {item.asset_type === 'audio' ? (
                  <AudioPlayer
                    audioUrl={`https://kcnczikreywcnyxjsriu.supabase.co/storage/v1/object/public/${item.file_path}`}
                    title={item.name}
                  />
                ) : (
                  <>
                    <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 flex items-center justify-center">
                      {item.asset_type === 'image' && (
                        <img 
                          src={`https://kcnczikreywcnyxjsriu.supabase.co/storage/v1/object/public/${item.file_path}`}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.parentElement?.appendChild(
                              Object.assign(document.createElement('div'), {
                                className: 'flex items-center justify-center w-full h-full',
                                innerHTML: '<svg class="h-12 w-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>'
                              })
                            );
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewImage({
                              url: `https://kcnczikreywcnyxjsriu.supabase.co/storage/v1/object/public/${item.file_path}`,
                              name: item.name,
                              createdAt: item.created_at
                            });
                          }}
                        />
                      )}
                      {item.asset_type === 'video' && <Video className="h-12 w-12 text-indigo-400" />}
                    </div>
                    <div className="p-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <TextToSpeechButton 
                        text={`${item.name}. Created on ${new Date(item.created_at).toLocaleDateString()}`}
                        iconOnly
                      />
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(
                            `https://kcnczikreywcnyxjsriu.supabase.co/storage/v1/object/public/${item.file_path}`,
                            item.original_filename || item.name
                          );
                        }}
                        className="p-2 bg-white dark:bg-slate-800 rounded-lg hover:scale-110 transition-transform"
                      >
                        <Download className="h-4 w-4 text-gray-700 dark:text-gray-300" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewImage({
                            url: `https://kcnczikreywcnyxjsriu.supabase.co/storage/v1/object/public/${item.file_path}`,
                            name: item.name,
                            createdAt: item.created_at
                          });
                        }}
                        className="p-2 bg-white dark:bg-slate-800 rounded-lg hover:scale-110 transition-transform"
                        title="Preview Image"
                      >
                        <Eye className="h-4 w-4 text-gray-700 dark:text-gray-300" />
                      </button>
                    </div>
                  </>
                )}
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
      
      {/* Image Preview Modal */}
      {previewImage && (
        <ImagePreviewModal
          isOpen={!!previewImage}
          onClose={() => setPreviewImage(null)}
          imageUrl={previewImage.url}
          imageName={previewImage.name}
          createdAt={previewImage.createdAt}
          onDownload={() => {
            handleDownload(previewImage.url, previewImage.name);
            setPreviewImage(null);
          }}
        />
      )}
    </div>
  );
}
