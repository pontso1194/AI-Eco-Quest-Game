import React from 'react';
import { Resources, Scene } from '../types';
import { Battery, Droplets, Trash2, Zap, Smile, BrainCircuit } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  resources: Resources;
  scene: Scene;
}

const ResourceMeter = ({ 
  icon: Icon, 
  value, 
  color, 
  label, 
  inverse = false 
}: { 
  icon: React.ElementType, 
  value: number, 
  color: string, 
  label: string,
  inverse?: boolean // If true, lower is better (so high value = red)
}) => {
  // Determine color based on value for inverse metrics (like pollution)
  let barColor = color;
  if (inverse) {
    if (value > 80) barColor = 'bg-red-500';
    else if (value > 50) barColor = 'bg-amber-500';
    else barColor = 'bg-emerald-500';
  } else {
    // For positive metrics like happiness
    if (value < 30) barColor = 'bg-red-500';
    else if (value < 60) barColor = 'bg-amber-500';
    else barColor = 'bg-emerald-500';
  }

  return (
    <div className="flex flex-col items-center w-full max-w-[80px] md:max-w-[100px]">
      <div className="flex items-center space-x-1 mb-1 text-xs uppercase tracking-wider text-slate-400">
        <Icon size={14} />
        <span className="hidden md:inline">{label}</span>
      </div>
      <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
        <div 
          className={`h-full transition-all duration-1000 ease-in-out ${barColor}`} 
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <span className="text-xs text-slate-500 mt-1 font-mono">{value}%</span>
    </div>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, resources, scene }) => {
  const showHud = scene !== Scene.INTRO && scene !== Scene.TUTORIAL;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-cyan-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header / HUD */}
      <header className={`w-full p-4 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 transition-transform duration-500 ${showHud ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="max-w-6xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-2">
                <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/50">
                    <BrainCircuit className="text-cyan-400" />
                </div>
                <div>
                    <h1 className="font-heading text-lg font-bold text-white leading-tight">BOTOPIA</h1>
                    <p className="text-[10px] text-cyan-500 uppercase tracking-[0.2em]">System Online</p>
                </div>
            </div>

            <div className="flex space-x-4 md:space-x-8 flex-1 justify-end">
                <ResourceMeter icon={Zap} value={resources.power} color="bg-amber-400" label="Power" inverse />
                <ResourceMeter icon={Droplets} value={resources.water} color="bg-blue-400" label="Water" inverse />
                <ResourceMeter icon={Trash2} value={resources.waste} color="bg-purple-400" label="Waste" inverse />
                <ResourceMeter icon={Smile} value={resources.happiness} color="bg-yellow-400" label="Joy" />
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-6 relative z-10 flex flex-col">
        {children}
      </main>

    </div>
  );
};