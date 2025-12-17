import React, { useState, useEffect } from 'react';
import { GenUICard } from '../types';
import { generateSpeech, pcmToAudioBuffer } from '../services/geminiService';

interface CommunicationStripProps {
  selectedCard: GenUICard | null;
  modifiers: string[];
  onClear: () => void;
}

const CommunicationStrip: React.FC<CommunicationStripProps> = ({ selectedCard, modifiers, onClear }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  // Initialize AudioContext
  useEffect(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    setAudioContext(ctx);
    return () => {
      ctx.close();
    };
  }, []);

  if (!selectedCard) return null;

  // Construct the sentence
  const baseSentence = selectedCard.tts_text;
  const modifierText = modifiers.length > 0 ? ` with ${modifiers.join(' and ')}` : '';
  const fullSentence = `${baseSentence} ${modifierText}`;

  const handlePlay = async () => {
    if (isPlaying || !audioContext) return;
    
    // Ensure context is running (browser autoplay policy)
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    
    setIsPlaying(true);
    try {
      const pcmBytes = await generateSpeech(fullSentence);
      
      // Decode raw PCM manually
      const audioBuffer = pcmToAudioBuffer(pcmBytes, audioContext, 24000);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      
      source.onended = () => setIsPlaying(false);
      source.start();
      
    } catch (e) {
      console.error("Playback failed", e);
      setIsPlaying(false);
      alert("Audio generation failed. Please check API Key.");
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-50 pointer-events-none">
      <div className="max-w-3xl mx-auto bg-black text-white rounded-2xl shadow-2xl overflow-hidden pointer-events-auto border-t-4 border-yelp-orange flex flex-col md:flex-row items-center p-4 gap-4 animate-slide-up">
        
        {/* Sentence Display */}
        <div className="flex-1 text-center md:text-left">
          <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">
            Speaking
          </p>
          <p className="text-xl md:text-2xl font-bold text-white leading-tight">
            "{fullSentence}"
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
           <button 
            onClick={onClear}
            className="p-4 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-bold transition-colors"
            aria-label="Clear selection"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>

          <button
            onClick={handlePlay}
            disabled={isPlaying}
            className={`
              flex-1 md:flex-none px-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all transform
              ${isPlaying 
                ? 'bg-yelp-orange/50 cursor-wait' 
                : 'bg-yelp-orange hover:bg-amber-500 hover:scale-105 active:scale-95 text-black'
              }
            `}
          >
            {isPlaying ? (
              <>
                <span className="animate-pulse">Speaking...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                SPEAK
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommunicationStrip;