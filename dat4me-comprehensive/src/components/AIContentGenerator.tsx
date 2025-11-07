import { useState } from 'react'
import { Wand2, Image as ImageIcon, Video, Music, Loader2 } from 'lucide-react'
import { api } from '../lib/supabase'
import { SafeImage } from './SafeImage'

export function AIContentGenerator() {
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'audio'>('video')
  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<{ url: string; type: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [openaiApiKey, setOpenaiApiKey] = useState<string>(() => {
    // Load from localStorage on component mount
    return localStorage.getItem('openai_api_key') || ''
  })

  // Save API key to localStorage whenever it changes
  const handleApiKeyChange = (value: string) => {
    setOpenaiApiKey(value)
    localStorage.setItem('openai_api_key', value)
  }

  const quickSuggestions = [
    'Intro animation',
    'Product showcase',
    'Transition effects',
    'Social media clip',
  ]

  async function handleGenerate() {
    console.log('🚀 AI Generation started:', { type: activeTab, prompt })
    
    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }

    setGenerating(true)
    setError(null)
    setResult(null)
    console.log('📋 Generation parameters:', { type: activeTab, prompt, style: 'standard' })

    try {
      console.log('🔄 Calling API generateContent...')
      const generation = await api.generateContent(activeTab, prompt, 'standard', openaiApiKey)
      console.log('✅ API response received:', generation)
      
      if (generation.result_url) {
        setResult({ url: generation.result_url, type: activeTab })
        setPrompt('')
        console.log('🎯 Generation successful! Result URL:', generation.result_url)
      } else {
        console.error('❌ Generation failed: No result URL in response')
        setError('Generation completed but no result URL')
      }
    } catch (err: any) {
      console.error('💥 Generation error:', err)
      setError(err.message || 'Failed to generate content')
    } finally {
      setGenerating(false)
      console.log('🏁 Generation process completed')
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center space-x-2 mb-4">
        <Wand2 className="w-6 h-6 text-indigo-600" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          AI Content Generator
        </h2>
      </div>

      <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
        Create professional content with AI assistance
      </p>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => {
            console.log('🎨 Tab switched to: Image')
            setActiveTab('image')
          }}
          className={`flex items-center space-x-2 px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'image'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span className="font-medium">Image</span>
        </button>
        <button
          onClick={() => {
            console.log('🎥 Tab switched to: Video')
            setActiveTab('video')
          }}
          className={`flex items-center space-x-2 px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'video'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Video className="w-4 h-4" />
          <span className="font-medium">Video</span>
        </button>
        <button
          onClick={() => {
            console.log('🎵 Tab switched to: Audio')
            setActiveTab('audio')
          }}
          className={`flex items-center space-x-2 px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'audio'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Music className="w-4 h-4" />
          <span className="font-medium">Audio</span>
        </button>
      </div>

      {/* OpenAI API Key Input */}
      <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <label className="block text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
          OpenAI API Key (Optional)
        </label>
        <input
          type="password"
          value={openaiApiKey}
          onChange={(e) => handleApiKeyChange(e.target.value)}
          placeholder="sk-... (leave empty for mock generation)"
          className="w-full px-3 py-2 border border-blue-300 dark:border-blue-600 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent dark:bg-blue-900/30 dark:text-white text-sm"
        />
        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
          {openaiApiKey ? '✅ Real AI generation enabled' : '⚠️ Using mock generation (SVG placeholders)'}
        </p>
      </div>

      {/* Prompt Input */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            AI Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to create..."
            rows={4}
            disabled={generating}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none disabled:opacity-50"
          />
        </div>

        {/* Quick Suggestions */}
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick suggestions:</p>
          <div className="flex flex-wrap gap-2">
            {quickSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => setPrompt(suggestion)}
                disabled={generating}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm font-medium text-green-800 dark:text-green-300 mb-2">
              Generation complete!
            </p>
            {result.type === 'image' && (
              <SafeImage
                src={result.url}
                alt="Generated content"
                className="w-full h-48 object-cover rounded-lg"
                fallbackText="Generated content"
                width={400}
                height={192}
              />
            )}
            {result.type === 'audio' && (
              <audio controls className="w-full">
                <source src={result.url} type="audio/mpeg" />
              </audio>
            )}
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-green-600 dark:text-green-400 hover:underline mt-2 inline-block"
            >
              View full result
            </a>
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={generating || !prompt.trim()}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center space-x-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              <span>Generate with AI</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
