import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { 
  Film, Plus, Play, Download, Grid3x3, List, 
  Edit2, Trash2, Eye, Clapperboard, Users, Image as ImageIcon, Video,
  ArrowRight, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import { supabase } from '../lib/aiService';
import { TextToSpeechButton } from '../components/voice/VoiceComponents';

interface Scene {
  id: string;
  title: string;
  description: string;
  scene_number: number;
  script_text: string;
  duration_seconds: number;
  status: 'draft' | 'generating' | 'completed' | 'failed';
  prompt: string;
  order_index: number;
  created_at: string;
}

interface Sequence {
  id: string;
  title: string;
  description: string;
  total_duration_seconds: number;
  scene_count: number;
  status: 'draft' | 'in_progress' | 'completed';
  created_at: string;
}

interface Character {
  id: string;
  name: string;
  description: string;
  appearance_description: string;
  created_at: string;
}

export default function MovieProduction() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState<'scenes' | 'sequences' | 'characters'>('scenes');
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [view, id]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (view === 'scenes') {
        const query = supabase
          .from('scenes')
          .select('*')
          .order('order_index', { ascending: true });
        
        if (id) {
          query.eq('project_id', id);
        }

        const { data, error } = await query;
        if (error) throw error;
        setScenes(data || []);
      } else if (view === 'sequences') {
        const query = supabase
          .from('sequences')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (id) {
          query.eq('project_id', id);
        }

        const { data, error } = await query;
        if (error) throw error;
        setSequences(data || []);
      } else if (view === 'characters') {
        const query = supabase
          .from('characters')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (id) {
          query.eq('project_id', id);
        }

        const { data, error } = await query;
        if (error) throw error;
        setCharacters(data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'generating':
      case 'in_progress':
        return <Clock className="h-5 w-5 text-yellow-500 animate-spin" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Movie Production Studio
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Create AI-powered movies from thought to feature film
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
            <Plus className="h-5 w-5" />
            Create New
          </button>
        </div>

        {/* View Tabs */}
        <div className="flex gap-2 p-1 bg-gray-100 dark:bg-slate-800 rounded-lg w-fit">
          <button
            onClick={() => setView('scenes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
              view === 'scenes'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Clapperboard className="h-4 w-4" />
            <span className="font-medium">Scenes</span>
          </button>
          <button
            onClick={() => setView('sequences')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
              view === 'sequences'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Film className="h-4 w-4" />
            <span className="font-medium">Sequences</span>
          </button>
          <button
            onClick={() => setView('characters')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${
              view === 'characters'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Users className="h-4 w-4" />
            <span className="font-medium">Characters</span>
          </button>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <>
            {/* Scenes View */}
            {view === 'scenes' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {scenes.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <Clapperboard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      No scenes yet. Create your first scene to start building your movie.
                    </p>
                  </div>
                ) : (
                  scenes.map((scene) => (
                    <div
                      key={scene.id}
                      className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                            Scene {scene.scene_number}
                          </span>
                          {getStatusIcon(scene.status)}
                        </div>
                        <div className="flex gap-2">
                          <button className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">
                            <Edit2 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">
                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </button>
                        </div>
                      </div>
                      
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {scene.title}
                      </h3>
                      
                      <div className="flex items-start gap-2 mb-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 flex-1">
                          {scene.description}
                        </p>
                        <TextToSpeechButton 
                          text={`${scene.title}. ${scene.description}`}
                          iconOnly
                        />
                      </div>
                      
                      {scene.script_text && (
                        <div className="mb-4 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-start gap-2">
                            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3 italic flex-1">
                              "{scene.script_text}"
                            </p>
                            <TextToSpeechButton 
                              text={scene.script_text}
                              iconOnly
                            />
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">
                          <Clock className="h-4 w-4 inline mr-1" />
                          {formatDuration(scene.duration_seconds)}
                        </span>
                        <button className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline">
                          <Eye className="h-4 w-4" />
                          View
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Sequences View */}
            {view === 'sequences' && (
              <div className="space-y-4">
                {sequences.length === 0 ? (
                  <div className="text-center py-12">
                    <Film className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      No sequences yet. Create a sequence to combine scenes into a story.
                    </p>
                  </div>
                ) : (
                  sequences.map((sequence) => (
                    <div
                      key={sequence.id}
                      className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            {sequence.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {sequence.description}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {getStatusIcon(sequence.status)}
                          <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">
                            <Play className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Scenes</p>
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            {sequence.scene_count}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Duration</p>
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            {formatDuration(sequence.total_duration_seconds)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                            {sequence.status.replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Characters View */}
            {view === 'characters' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {characters.length === 0 ? (
                  <div className="col-span-full text-center py-12">
                    <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      No characters yet. Create characters to maintain consistency across scenes.
                    </p>
                  </div>
                ) : (
                  characters.map((character) => (
                    <div
                      key={character.id}
                      className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                          {character.name.charAt(0)}
                        </div>
                        <button className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">
                          <Edit2 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>
                      
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {character.name}
                      </h3>
                      
                      <div className="flex items-start gap-2 mb-3">
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                          {character.description}
                        </p>
                        <TextToSpeechButton 
                          text={`${character.name}. ${character.description}. Appearance: ${character.appearance_description}`}
                          iconOnly
                        />
                      </div>
                      
                      <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Appearance:
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {character.appearance_description}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}
