import { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useVoiceInteraction';

// Re-export AudioPlayer from AudioPlayer.tsx
export { AudioPlayer } from './AudioPlayer';

interface VoiceInputProps {
  onTranscriptChange: (transcript: string) => void;
  className?: string;
}

export function VoiceInput({ onTranscriptChange, className = '' }: VoiceInputProps) {
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const [showWaveform, setShowWaveform] = useState(false);

  useEffect(() => {
    if (transcript) {
      onTranscriptChange(transcript);
    }
  }, [transcript, onTranscriptChange]);

  useEffect(() => {
    setShowWaveform(isListening);
  }, [isListening]);

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <div className={`text-xs text-gray-500 dark:text-gray-400 ${className}`}>
        Voice input not supported in this browser
      </div>
    );
  }

  return (
    <div className={className}>
      <button
        onClick={handleToggleListening}
        className={`relative p-3 rounded-full transition-all ${
          isListening
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
        }`}
        title={isListening ? 'Stop recording' : 'Start voice input'}
      >
        {isListening ? (
          <MicOff className="h-5 w-5" />
        ) : (
          <Mic className="h-5 w-5" />
        )}
        
        {showWaveform && (
          <span className="absolute -inset-1 rounded-full border-2 border-red-400 animate-ping" />
        )}
      </button>

      {isListening && (
        <div className="mt-2 text-xs">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <div className="flex gap-1">
              <div className="w-1 h-4 bg-red-500 animate-pulse" style={{ animationDelay: '0ms' }} />
              <div className="w-1 h-6 bg-red-500 animate-pulse" style={{ animationDelay: '150ms' }} />
              <div className="w-1 h-5 bg-red-500 animate-pulse" style={{ animationDelay: '300ms' }} />
            </div>
            <span>Listening...</span>
          </div>
        </div>
      )}

      {interimTranscript && (
        <div className="mt-2 p-2 bg-gray-100 dark:bg-slate-700 rounded text-sm text-gray-600 dark:text-gray-400 italic">
          {interimTranscript}
        </div>
      )}

      {error && (
        <div className="mt-2 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
    </div>
  );
}

interface TextToSpeechButtonProps {
  text: string;
  className?: string;
  iconOnly?: boolean;
}

export function TextToSpeechButton({ text, className = '', iconOnly = false }: TextToSpeechButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleSpeak = () => {
    if (!isSupported) return;

    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={handleSpeak}
        className="p-2 bg-indigo-100 dark:bg-indigo-900/30 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg transition-colors"
        title={isSpeaking ? (isPaused ? 'Resume' : 'Pause') : 'Play audio'}
      >
        {isSpeaking && !isPaused ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>

      {isSpeaking && (
        <button
          onClick={handleStop}
          className="p-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg transition-colors"
          title="Stop"
        >
          <VolumeX className="h-4 w-4" />
        </button>
      )}

      {!iconOnly && isSpeaking && (
        <span className="text-xs text-gray-600 dark:text-gray-400">
          {isPaused ? 'Paused' : 'Playing...'}
        </span>
      )}
    </div>
  );
}
