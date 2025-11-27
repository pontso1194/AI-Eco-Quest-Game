import React, { useEffect, useState } from 'react';
import { Bot, ChevronRight } from 'lucide-react';

interface RobotGuideProps {
  text: string;
  mood?: 'happy' | 'concerned' | 'neutral' | 'excited';
  onNext?: () => void;
  showNext?: boolean;
}

export const RobotGuide: React.FC<RobotGuideProps> = ({ text, mood = 'happy', onNext, showNext = true }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    let index = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      setDisplayedText((prev) => {
        if (index < text.length) {
          index++;
          return text.slice(0, index);
        }
        clearInterval(timer);
        return prev;
      });
    }, 20); // Typing effect speed

    return () => clearInterval(timer);
  }, [text]);

  const getMoodColor = () => {
    switch (mood) {
      case 'concerned': return 'text-amber-400 border-amber-500/50 bg-amber-950/30';
      case 'excited': return 'text-emerald-400 border-emerald-500/50 bg-emerald-950/30';
      default: return 'text-cyan-400 border-cyan-500/50 bg-cyan-950/30';
    }
  };

  return (
    <div className="fixed bottom-0 left-0 w-full p-4 z-50 pointer-events-none flex justify-center">
      <div className={`pointer-events-auto max-w-3xl w-full backdrop-blur-xl border-t border-x rounded-t-2xl p-6 shadow-2xl flex items-start gap-6 transition-colors duration-500 ${getMoodColor()} border-b-0`}>
        
        {/* Avatar */}
        <div className="hidden md:flex flex-col items-center justify-center shrink-0">
            <div className={`w-20 h-20 rounded-full border-2 flex items-center justify-center bg-slate-950 shadow-inner ${mood === 'concerned' ? 'border-amber-400' : 'border-cyan-400'}`}>
                <Bot size={40} className={mood === 'concerned' ? 'text-amber-400 animate-pulse' : 'text-cyan-400 animate-bounce'} />
            </div>
            <span className="mt-2 font-heading font-bold text-sm tracking-wider">CIRCUIT</span>
        </div>

        {/* Text Area */}
        <div className="flex-1">
            <h4 className="md:hidden font-heading font-bold text-xs mb-1 opacity-70">CIRCUIT SAYS:</h4>
            <p className="text-lg md:text-xl font-medium leading-relaxed font-sans min-h-[3.5rem] text-slate-100 text-shadow-sm">
                {displayedText}
                <span className="animate-pulse inline-block ml-1 w-2 h-4 bg-current align-middle"></span>
            </p>
        </div>

        {/* Action Button */}
        {showNext && displayedText.length === text.length && (
            <button 
                onClick={onNext}
                className="shrink-0 bg-white text-slate-950 hover:bg-cyan-100 p-3 rounded-full transition-all hover:scale-110 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.3)] animate-in fade-in zoom-in duration-300"
            >
                <ChevronRight size={28} strokeWidth={3} />
            </button>
        )}
      </div>
    </div>
  );
};