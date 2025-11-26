import React, { useState, useEffect } from 'react';
import { GameState, Scene, Resources, ProjectCard, LevelConfig } from './types';
import { INITIAL_RESOURCES, PROJECTS_POWER, PROJECTS_WATER, PROJECTS_WASTE, SCENARIO_OPTIONS } from './constants';
import { Layout } from './components/Layout';
import { RobotGuide } from './components/RobotGuide';
import { SolarGame, PipeGame, SortGame, TutorialMatchGame } from './components/MiniGames';
import { generateConclusion, generateScenarioFeedback } from './services/geminiService';
import { Play, RotateCcw, ShieldAlert, Cpu, Wind, Search, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    currentScene: Scene.INTRO,
    resources: { ...INITIAL_RESOURCES },
    completedLevels: [],
    lastFeedback: null,
  });

  const [dialogue, setDialogue] = useState<string>("Greetings, future innovator! Welcome to Botopia!");
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [showMiniGame, setShowMiniGame] = useState(false);
  const [miniGameCompleted, setMiniGameCompleted] = useState(false);
  const [tutorialCompleted, setTutorialCompleted] = useState(false);
  const [geminiLoading, setGeminiLoading] = useState(false);

  // --- Helpers to Update Resources ---
  const updateResources = (delta: Partial<Resources>) => {
    setState(prev => {
        const newResources = { ...prev.resources };
        (Object.keys(delta) as Array<keyof Resources>).forEach(key => {
            const val = delta[key];
            if (val !== undefined) {
                newResources[key] = Math.max(0, Math.min(100, newResources[key] + val));
            }
        });
        return { ...prev, resources: newResources };
    });
  };

  // --- Scene Navigation ---
  const nextScene = () => {
    setState(prev => {
        switch (prev.currentScene) {
            case Scene.INTRO: return { ...prev, currentScene: Scene.TUTORIAL };
            case Scene.TUTORIAL: return { ...prev, currentScene: Scene.CHALLENGE_INTRO };
            case Scene.CHALLENGE_INTRO: return { ...prev, currentScene: Scene.LEVEL_POWER };
            case Scene.LEVEL_POWER: return { ...prev, currentScene: Scene.LEVEL_WATER };
            case Scene.LEVEL_WATER: return { ...prev, currentScene: Scene.LEVEL_WASTE };
            case Scene.LEVEL_WASTE: return { ...prev, currentScene: Scene.SCENARIO };
            case Scene.SCENARIO: return { ...prev, currentScene: Scene.CONCLUSION };
            default: return prev;
        }
    });
    // Reset transient states
    setSelectedProjects([]);
    setShowMiniGame(false);
    setMiniGameCompleted(false);
    setTutorialCompleted(false);
  };

  // --- Dialogue Management ---
  useEffect(() => {
    switch (state.currentScene) {
        case Scene.INTRO:
            setDialogue("Greetings, future innovator! I'm Circuit. We're going to explore how AI helps us, but also learn about its messy side!");
            break;
        case Scene.TUTORIAL:
            setDialogue("First, let's see AI's superpowers! It can make our energy clean and protect our planet.");
            break;
        case Scene.CHALLENGE_INTRO:
            setDialogue("But wait! There's a secret side to AI... it's also a bit 'messy.' All that smart processing needs power and creates waste!");
            break;
        case Scene.LEVEL_POWER:
            setDialogue("Oh no, the grid is straining! Choose 3 projects, but watch the Power Cost!");
            break;
        case Scene.LEVEL_WATER:
            setDialogue("Our data centers are thirsty! We need cooling, but water is scarce. Choose wisely.");
            break;
        case Scene.LEVEL_WASTE:
            setDialogue("Old chips are piling up. We need to upgrade, but e-waste is toxic. Recycle or dispose?");
            break;
        case Scene.SCENARIO:
            setDialogue("EMERGENCY! A massive forest fire has started near the server farm. We need a solution NOW.");
            break;
        case Scene.CONCLUSION:
             // Will be populated by effect or default
            break;
    }
  }, [state.currentScene]);


  // --- Logic for Levels ---
  const handleProjectSelect = (project: ProjectCard) => {
    if (selectedProjects.includes(project.id)) {
        setSelectedProjects(prev => prev.filter(id => id !== project.id));
        // Refund costs (simple logic for UX, though typically costs apply on commit. Let's do toggle for selection UI)
    } else {
        if (selectedProjects.length < 3) {
            setSelectedProjects(prev => [...prev, project.id]);
        }
    }
  };

  const commitProjects = (projects: ProjectCard[]) => {
      // Apply costs
      let powerCost = 0;
      let waterCost = 0;
      let wasteCost = 0;
      let innBenefit = 0;
      let hapBenefit = 0;

      projects.forEach(p => {
          if (selectedProjects.includes(p.id)) {
             powerCost += p.costs.power || 0;
             waterCost += p.costs.water || 0;
             wasteCost += p.costs.waste || 0;
             innBenefit += p.benefits.innovation || 0;
             hapBenefit += p.benefits.happiness || 0;
             // Eco benefits reduce costs/pollution
             if (p.benefits.eco) {
                 powerCost -= (p.benefits.eco * 0.5); // Simplified logic
             }
          }
      });

      updateResources({
          power: powerCost,
          water: waterCost,
          waste: wasteCost,
          innovation: innBenefit,
          happiness: hapBenefit
      });

      setShowMiniGame(true);
      setDialogue("Great choices! Now, let's optimize the systems manually to save even more resources!");
  };

  const handleMiniGameComplete = (bonusType: 'power' | 'water' | 'waste') => {
      setMiniGameCompleted(true);
      updateResources({ [bonusType]: -20 }); // 20% reduction bonus
      setDialogue(`System Optimized! ${bonusType.toUpperCase()} consumption reduced significantly. Good job!`);
  };

  const handleTutorialComplete = () => {
    setTutorialCompleted(true);
    setDialogue("Good Job! You've matched AI to its benefits.");
  };

  // --- Logic for Scenario ---
  const handleScenarioChoice = async (optionId: string) => {
      const option = SCENARIO_OPTIONS.find(o => o.id === optionId);
      if (!option) return;

      setGeminiLoading(true);
      
      // Apply immediate impact
      updateResources(option.impact);

      // Get Feedback
      const feedback = await generateScenarioFeedback(option.title, state.resources) || option.text;
      
      setDialogue(feedback);
      setGeminiLoading(false);
      setState(prev => ({ ...prev, lastFeedback: feedback }));

      // Delay then next
      setTimeout(() => {
          nextScene();
      }, 8000); 
  };

  // --- Logic for Conclusion ---
  useEffect(() => {
    if (state.currentScene === Scene.CONCLUSION) {
        const fetchConclusion = async () => {
            setGeminiLoading(true);
            const text = await generateConclusion(state.resources);
            setDialogue(text || "You did it! You learned how to harness AI's power while being mindful of its costs!");
            setGeminiLoading(false);
        };
        fetchConclusion();
    }
  }, [state.currentScene]);


  // --- Render Helpers ---
  const renderLevel = (config: LevelConfig, projectPool: ProjectCard[]) => {
      if (showMiniGame) {
          return (
             <div className="flex flex-col items-center justify-center h-full min-h-[50vh]">
                 {!miniGameCompleted ? (
                     <>
                        {config.miniGame === 'SOLAR' && <SolarGame onComplete={() => handleMiniGameComplete('power')} />}
                        {config.miniGame === 'PIPES' && <PipeGame onComplete={() => handleMiniGameComplete('water')} />}
                        {config.miniGame === 'SORT' && <SortGame onComplete={() => handleMiniGameComplete('waste')} />}
                     </>
                 ) : (
                     <div className="text-center animate-in fade-in zoom-in">
                         <h2 className="text-3xl font-heading text-emerald-400 mb-4">Level Complete!</h2>
                         <button onClick={nextScene} className="bg-white text-slate-900 px-8 py-3 rounded-full font-bold hover:bg-cyan-100 transition">
                            Next Challenge <ArrowRight className="inline ml-2" />
                         </button>
                     </div>
                 )}
             </div>
          );
      }

      return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-heading text-cyan-400">{config.title}</h2>
                <p className="text-slate-400">{config.description}</p>
                <p className="text-sm mt-2 font-mono text-amber-500">Selection Required: {selectedProjects.length}/3</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projectPool.map(project => {
                    const isSelected = selectedProjects.includes(project.id);
                    return (
                        <div 
                            key={project.id}
                            onClick={() => handleProjectSelect(project)}
                            className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                                isSelected 
                                    ? 'bg-cyan-950/50 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]' 
                                    : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className={`font-bold ${isSelected ? 'text-cyan-300' : 'text-slate-200'}`}>{project.title}</h3>
                                {isSelected && <div className="bg-cyan-500 w-3 h-3 rounded-full shadow-[0_0_10px_#06b6d4]" />}
                            </div>
                            <p className="text-sm text-slate-400 mb-4">{project.description}</p>
                            
                            <div className="flex flex-wrap gap-2 text-xs">
                                {project.costs.power && <span className="bg-amber-950/50 text-amber-400 px-2 py-1 rounded border border-amber-500/20">⚡ -{project.costs.power}</span>}
                                {project.costs.water && <span className="bg-blue-950/50 text-blue-400 px-2 py-1 rounded border border-blue-500/20">💧 -{project.costs.water}</span>}
                                {project.costs.waste && <span className="bg-purple-950/50 text-purple-400 px-2 py-1 rounded border border-purple-500/20">🗑️ +{project.costs.waste}</span>}
                                {project.benefits.innovation && <span className="bg-emerald-950/50 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20">💡 +{project.benefits.innovation}</span>}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-center pt-4">
                <button 
                    disabled={selectedProjects.length !== 3}
                    onClick={() => commitProjects(projectPool)}
                    className="disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all transform hover:scale-105"
                >
                    IMPLEMENT PROJECTS
                </button>
            </div>
        </div>
      );
  };

  // --- Main Render Switch ---
  return (
    <Layout resources={state.resources} scene={state.currentScene}>
      <div className="pb-32"> {/* Spacer for robot */}
      
        {/* Intro */}
        {state.currentScene === Scene.INTRO && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-in fade-in duration-700">
                <div className="w-48 h-48 rounded-full bg-cyan-500/10 flex items-center justify-center border-4 border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.3)]">
                    <Cpu size={80} className="text-cyan-400" />
                </div>
                <div>
                    <h1 className="text-4xl md:text-6xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 mb-4">
                        AI ECO-QUEST
                    </h1>
                    <p className="text-xl text-slate-400 tracking-widest uppercase">Balance the Bots</p>
                </div>
                <button onClick={nextScene} className="bg-white text-slate-900 px-10 py-4 rounded-full font-bold text-xl hover:bg-cyan-50 transition-colors shadow-xl">
                    BEGIN MISSION
                </button>
            </div>
        )}

        {/* Tutorial */}
        {state.currentScene === Scene.TUTORIAL && (
            <div className="max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[50vh] animate-in slide-in-from-right duration-500">
                {!tutorialCompleted ? (
                   <TutorialMatchGame onComplete={handleTutorialComplete} />
                ) : (
                    <div className="text-center animate-in fade-in zoom-in">
                         <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Wind size={48} className="text-emerald-400" />
                         </div>
                         <h2 className="text-3xl font-heading text-emerald-400 mb-4">Excellent!</h2>
                         <p className="text-slate-300 mb-8 max-w-md">You understand how AI can help the world. But now, let's look closer at the infrastructure powering it.</p>
                         <button onClick={nextScene} className="bg-white text-slate-900 px-8 py-3 rounded-full font-bold hover:bg-cyan-100 transition">
                            Next Mission <ArrowRight className="inline ml-2" />
                         </button>
                    </div>
                )}
            </div>
        )}

        {/* Challenge Intro */}
        {state.currentScene === Scene.CHALLENGE_INTRO && (
            <div className="relative flex flex-col items-center justify-center min-h-[50vh] text-center max-w-2xl mx-auto animate-in fade-in duration-1000">
                {/* Visual Glitch Overlay */}
                <div className="absolute inset-0 bg-slate-950/80 animate-flicker pointer-events-none z-0 rounded-3xl" />
                
                <div className="relative z-10">
                    <ShieldAlert size={80} className="text-amber-500 mb-6 animate-pulse mx-auto" />
                    <h2 className="text-3xl font-heading text-white mb-6">The Hidden Cost</h2>
                    <p className="text-lg text-slate-300 mb-8 leading-relaxed">
                        Botopia is flickering. The servers are overheating. <br/>
                        <span className="text-amber-400 font-bold">Innovation isn't free.</span>
                    </p>
                    <button onClick={nextScene} className="bg-amber-500 text-black px-8 py-3 rounded-full font-bold hover:bg-amber-400 transition shadow-lg shadow-amber-900/50">
                        ACCEPT CHALLENGE
                    </button>
                </div>
            </div>
        )}

        {/* Levels */}
        {state.currentScene === Scene.LEVEL_POWER && renderLevel(
            { title: "Level 1: Power Hungry", description: "Optimize energy consumption.", resourceFocus: 'power', projects: PROJECTS_POWER, miniGame: 'SOLAR' },
            PROJECTS_POWER
        )}
        {state.currentScene === Scene.LEVEL_WATER && renderLevel(
            { title: "Level 2: Water Thirsty", description: "Manage cooling and water resources.", resourceFocus: 'water', projects: PROJECTS_WATER, miniGame: 'PIPES' },
            PROJECTS_WATER
        )}
        {state.currentScene === Scene.LEVEL_WASTE && renderLevel(
            { title: "Level 3: E-Waste Crisis", description: "Handle hardware lifecycles responsibly.", resourceFocus: 'waste', projects: PROJECTS_WASTE, miniGame: 'SORT' },
            PROJECTS_WASTE
        )}

        {/* Scenario */}
        {state.currentScene === Scene.SCENARIO && (
            <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom duration-500">
                <div className="bg-red-950/30 border border-red-500/50 p-6 rounded-xl mb-8 flex items-start gap-4">
                    <ShieldAlert className="text-red-500 shrink-0 mt-1" size={32} />
                    <div>
                        <h2 className="text-2xl font-heading text-red-400 mb-2">CRITICAL ALERT: FOREST FIRE DETECTED</h2>
                        <p className="text-red-100">Proximity to Server Farm Alpha: <span className="font-mono font-bold">CRITICAL</span>. Immediate response required.</p>
                    </div>
                </div>

                {geminiLoading ? (
                     <div className="flex flex-col items-center justify-center py-12">
                         <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                         <p className="text-cyan-400 animate-pulse">Analyzing Scenario Impact...</p>
                     </div>
                ) : !state.lastFeedback ? (
                    <div className="grid md:grid-cols-3 gap-6">
                        {SCENARIO_OPTIONS.map(opt => (
                            <button 
                                key={opt.id}
                                onClick={() => handleScenarioChoice(opt.id)}
                                className="bg-slate-900 p-6 rounded-xl border border-slate-700 hover:border-cyan-400 hover:bg-slate-800 transition-all text-left flex flex-col h-full group"
                            >
                                <span className="text-4xl font-heading text-slate-700 font-bold mb-4 group-hover:text-cyan-500/50 transition-colors">{opt.id}</span>
                                <h3 className="font-bold text-lg mb-2 text-white">{opt.title}</h3>
                                <p className="text-sm text-slate-400 flex-1">{opt.description}</p>
                            </button>
                        ))}
                    </div>
                ) : (
                    // Feedback View
                     <div className="text-center py-12">
                         <h3 className="text-2xl font-heading text-white mb-6">Outcome Analysis</h3>
                         <p className="text-xl text-cyan-200 mb-8 max-w-2xl mx-auto leading-relaxed italic">"{state.lastFeedback}"</p>
                     </div>
                )}
            </div>
        )}

        {/* Conclusion */}
        {state.currentScene === Scene.CONCLUSION && (
            <div className="max-w-2xl mx-auto text-center animate-in zoom-in duration-700">
                 <h2 className="text-4xl font-heading text-emerald-400 mb-8">Mission Accomplished!</h2>
                 
                 <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 mb-8">
                     <h3 className="text-xl font-bold mb-6 text-white border-b border-slate-800 pb-4">Performance Report</h3>
                     <div className="space-y-4">
                         <div className="flex justify-between items-center">
                             <span className="text-slate-400">Final Happiness</span>
                             <span className="text-emerald-400 font-mono text-xl">{Math.round(state.resources.happiness)}/100</span>
                         </div>
                         <div className="flex justify-between items-center">
                             <span className="text-slate-400">Innovation Score</span>
                             <span className="text-cyan-400 font-mono text-xl">{Math.round(state.resources.innovation)}</span>
                         </div>
                         <div className="flex justify-between items-center">
                             <span className="text-slate-400">Environmental Impact</span>
                             <span className={`font-mono text-xl ${state.resources.waste < 30 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                 {state.resources.waste < 30 ? 'MINIMAL' : 'MODERATE'}
                             </span>
                         </div>
                     </div>
                 </div>

                 <button 
                    onClick={() => window.location.reload()}
                    className="flex items-center justify-center mx-auto space-x-2 text-slate-400 hover:text-white transition-colors"
                 >
                     <RotateCcw size={20} />
                     <span>Reboot Simulation</span>
                 </button>
            </div>
        )}

      </div>

      <RobotGuide 
        text={dialogue} 
        mood={state.currentScene === Scene.SCENARIO ? 'concerned' : 'happy'}
        // Hide next button during mini-games or when waiting for selection
        showNext={!showMiniGame && !geminiLoading && state.currentScene !== Scene.TUTORIAL && (state.currentScene === Scene.INTRO || state.currentScene === Scene.CHALLENGE_INTRO || !!state.lastFeedback || (state.currentScene === Scene.CONCLUSION))}
        onNext={nextScene}
      />
    </Layout>
  );
};

export default App;