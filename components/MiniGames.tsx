import React, { useState, useEffect } from 'react';
import { Sun, RotateCw, CheckCircle2, Trash2, Recycle, ArrowRight, Wind, ShieldAlert, Search, Zap, TreePine, FlaskConical } from 'lucide-react';

// --- Tutorial Matching Game ---
interface TutorialMatchGameProps {
  onComplete: () => void;
}

export const TutorialMatchGame: React.FC<TutorialMatchGameProps> = ({ onComplete }) => {
  const [matches, setMatches] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shaking, setShaking] = useState<string | null>(null);

  const items = [
    { id: 'grid', label: 'Wind Turbine', icon: Wind, color: 'text-cyan-400' },
    { id: 'forest', label: 'Forest Monitor', icon: TreePine, color: 'text-emerald-400' },
    { id: 'science', label: 'Lab Data', icon: FlaskConical, color: 'text-purple-400' },
  ];

  const targets = [
    { id: 'forest', label: 'Protect Planet', description: 'Detect fires early' },
    { id: 'science', label: 'New Discoveries', description: 'Invent materials' },
    { id: 'grid', label: 'Clean Energy', description: 'Optimize grid' },
  ];

  const handleItemClick = (id: string) => {
    if (matches.includes(id)) return;
    setSelectedId(id);
  };

  const handleTargetClick = (id: string) => {
    if (!selectedId || matches.includes(id)) return;
    
    if (selectedId === id) {
      setMatches(prev => [...prev, id]);
      setSelectedId(null);
    } else {
      setShaking(id);
      setTimeout(() => setShaking(null), 500);
      setSelectedId(null);
    }
  };

  useEffect(() => {
    if (matches.length === 3) {
      setTimeout(onComplete, 1000);
    }
  }, [matches, onComplete]);

  return (
    <div className="bg-slate-900/90 p-6 md:p-8 rounded-xl border border-cyan-500/30 w-full max-w-4xl mx-auto">
      <h3 className="text-xl font-heading text-cyan-400 mb-2 text-center">Training Module: AI Capabilities</h3>
      <p className="mb-8 text-slate-400 text-center">Tap an icon, then tap its matching benefit!</p>

      <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
        
        {/* Sources */}
        <div className="flex flex-col gap-4">
          {items.map((item) => {
            const isMatched = matches.includes(item.id);
            const isSelected = selectedId === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                disabled={isMatched}
                className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${
                  isMatched 
                    ? 'border-transparent bg-slate-800/50 opacity-50 cursor-default' 
                    : isSelected
                      ? 'border-cyan-400 bg-cyan-900/20 shadow-[0_0_15px_rgba(34,211,238,0.3)] scale-105'
                      : 'border-slate-700 bg-slate-800 hover:border-slate-500 hover:bg-slate-750'
                }`}
              >
                <item.icon size={24} className={item.color} />
                <span className={`font-bold ${isMatched ? 'text-slate-500' : 'text-slate-200'}`}>{item.label}</span>
                {isMatched && <CheckCircle2 size={20} className="ml-auto text-green-500" />}
              </button>
            );
          })}
        </div>

        {/* Targets */}
        <div className="flex flex-col gap-4">
          {targets.map((target) => {
            const isMatched = matches.includes(target.id);
            const isShaking = shaking === target.id;

            return (
              <button
                key={target.id}
                onClick={() => handleTargetClick(target.id)}
                disabled={isMatched}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  isShaking ? 'animate-shake border-red-500' : ''
                } ${
                  isMatched 
                    ? 'border-green-500/50 bg-green-900/10' 
                    : selectedId 
                      ? 'border-slate-600 border-dashed bg-slate-800/50 hover:bg-slate-800 cursor-pointer'
                      : 'border-slate-800 bg-slate-900/50 cursor-default'
                }`}
              >
                <h4 className={`font-bold ${isMatched ? 'text-green-400' : 'text-slate-300'}`}>{target.label}</h4>
                <p className="text-xs text-slate-500">{target.description}</p>
              </button>
            );
          })}
        </div>

      </div>
      
      {matches.length === 3 && (
        <div className="mt-6 text-center text-green-400 font-bold animate-pulse">
            Calibration Complete!
        </div>
      )}
    </div>
  );
};


// --- Solar Connect Game ---
interface SolarGameProps {
  onComplete: () => void;
}

export const SolarGame: React.FC<SolarGameProps> = ({ onComplete }) => {
  // Simple logic: 4 nodes, click to activate. All must be active.
  const [nodes, setNodes] = useState([false, false, false, false]);

  const toggleNode = (index: number) => {
    const newNodes = [...nodes];
    newNodes[index] = !newNodes[index];
    setNodes(newNodes);
  };

  useEffect(() => {
    if (nodes.every(n => n)) {
      setTimeout(onComplete, 1000);
    }
  }, [nodes, onComplete]);

  return (
    <div className="bg-slate-900/90 p-8 rounded-xl border border-amber-500/30 flex flex-col items-center">
      <h3 className="text-xl font-heading text-amber-400 mb-6">System Alert: Align Solar Arrays!</h3>
      <p className="mb-8 text-slate-400 text-center">Click all panels to activate the grid connection.</p>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        {nodes.map((isActive, idx) => (
          <button
            key={idx}
            onClick={() => toggleNode(idx)}
            className={`w-24 h-24 rounded-lg flex items-center justify-center transition-all duration-300 border-2 ${
              isActive 
                ? 'bg-amber-400 border-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.6)] scale-105' 
                : 'bg-slate-800 border-slate-600 hover:border-amber-500/50'
            }`}
          >
            <Sun size={40} className={isActive ? 'text-slate-900 animate-spin-slow' : 'text-slate-600'} />
          </button>
        ))}
      </div>
      
      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
        <div 
            className="h-full bg-amber-400 transition-all duration-500" 
            style={{ width: `${(nodes.filter(n => n).length / 4) * 100}%` }}
        />
      </div>
    </div>
  );
};

// --- Pipe Fix Game ---
interface PipeGameProps {
  onComplete: () => void;
}

export const PipeGame: React.FC<PipeGameProps> = ({ onComplete }) => {
  // 3 Leaks to fix by clicking
  const [leaks, setLeaks] = useState([true, true, true]);

  const fixLeak = (index: number) => {
    const newLeaks = [...leaks];
    newLeaks[index] = false;
    setLeaks(newLeaks);
  };

  useEffect(() => {
    if (leaks.every(l => !l)) {
      setTimeout(onComplete, 1000);
    }
  }, [leaks, onComplete]);

  return (
    <div className="bg-slate-900/90 p-8 rounded-xl border border-blue-500/30 flex flex-col items-center">
      <h3 className="text-xl font-heading text-blue-400 mb-6">Emergency: Water Leaks Detected!</h3>
      <p className="mb-8 text-slate-400 text-center">Tap the bursting pipes to seal them!</p>
      
      <div className="flex space-x-4 mb-8 relative">
        {/* Background Pipe Visual */}
        <div className="absolute top-1/2 left-0 w-full h-4 bg-slate-700 -translate-y-1/2 rounded-full z-0" />
        
        {leaks.map((isLeaking, idx) => (
          <button
            key={idx}
            onClick={() => fixLeak(idx)}
            disabled={!isLeaking}
            className={`w-20 h-20 rounded-full z-10 relative flex items-center justify-center transition-all border-4 ${
              isLeaking 
                ? 'bg-red-500 border-red-300 animate-pulse cursor-pointer' 
                : 'bg-blue-500 border-blue-300 cursor-default'
            }`}
          >
            {isLeaking ? (
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <RotateCw className="text-white animate-spin" />
                </div>
            ) : (
                <CheckCircle2 className="text-white w-10 h-10" />
            )}
          </button>
        ))}
      </div>
       <div className="text-blue-300 font-mono">
            STATUS: {leaks.some(l => l) ? 'CRITICAL - LOSING WATER' : 'SECURE - FLOW OPTIMIZED'}
       </div>
    </div>
  );
};

// --- Waste Sort Game ---
interface SortGameProps {
  onComplete: () => void;
}

export const SortGame: React.FC<SortGameProps> = ({ onComplete }) => {
  const [score, setScore] = useState(0);
  const [currentItem, setCurrentItem] = useState<'RECYCLE' | 'TRASH'>('RECYCLE');
  const [itemsLeft, setItemsLeft] = useState(5);

  // Randomize next item
  const nextItem = () => {
    if (itemsLeft <= 1) {
        setItemsLeft(0);
        setTimeout(onComplete, 500);
        return;
    }
    setItemsLeft(p => p - 1);
    setCurrentItem(Math.random() > 0.5 ? 'RECYCLE' : 'TRASH');
  };

  const handleSort = (bin: 'RECYCLE' | 'TRASH') => {
    if (bin === currentItem) {
        setScore(s => s + 1);
    }
    nextItem();
  };

  if (itemsLeft === 0) {
      return (
        <div className="bg-slate-900/90 p-8 rounded-xl border border-green-500/30 flex flex-col items-center">
            <h3 className="text-xl font-heading text-green-400 mb-6">Sorting Complete!</h3>
            <p className="text-2xl text-white mb-4">Efficiency: {Math.round((score/5)*100)}%</p>
            <CheckCircle2 size={64} className="text-green-500" />
        </div>
      )
  }

  return (
    <div className="bg-slate-900/90 p-8 rounded-xl border border-purple-500/30 flex flex-col items-center w-full max-w-md">
      <h3 className="text-xl font-heading text-purple-400 mb-2">Protocol: E-Waste Sort</h3>
      <p className="text-slate-500 mb-8 text-sm uppercase tracking-widest">Items Remaining: {itemsLeft}</p>
      
      {/* Item Display */}
      <div className="w-32 h-32 bg-slate-800 rounded-2xl flex items-center justify-center mb-8 shadow-inner border border-slate-700 animate-in zoom-in duration-300 key={itemsLeft}">
        {currentItem === 'RECYCLE' ? (
            <Recycle size={64} className="text-green-400" />
        ) : (
            <Trash2 size={64} className="text-red-400" />
        )}
      </div>

      <div className="flex gap-4 w-full">
        <button 
            onClick={() => handleSort('RECYCLE')}
            className="flex-1 bg-green-600 hover:bg-green-500 text-white p-4 rounded-xl flex flex-col items-center transition-transform active:scale-95"
        >
            <Recycle className="mb-2" />
            <span className="font-bold">RECYCLE</span>
        </button>
        <button 
            onClick={() => handleSort('TRASH')}
            className="flex-1 bg-red-600 hover:bg-red-500 text-white p-4 rounded-xl flex flex-col items-center transition-transform active:scale-95"
        >
            <Trash2 className="mb-2" />
            <span className="font-bold">DISPOSE</span>
        </button>
      </div>
    </div>
  );
};