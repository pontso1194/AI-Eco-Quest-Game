export enum Scene {
  INTRO = 'INTRO',
  TUTORIAL = 'TUTORIAL',
  CHALLENGE_INTRO = 'CHALLENGE_INTRO',
  LEVEL_POWER = 'LEVEL_POWER',
  LEVEL_WATER = 'LEVEL_WATER',
  LEVEL_WASTE = 'LEVEL_WASTE',
  SCENARIO = 'SCENARIO',
  CONCLUSION = 'CONCLUSION',
}

export interface Resources {
  power: number; // 0-100, lower is better (consumption)
  water: number; // 0-100, lower is better (consumption)
  waste: number; // 0-100, lower is better (accumulation)
  innovation: number; // 0-100, higher is better
  happiness: number; // 0-100, higher is better
}

export interface ProjectCard {
  id: string;
  title: string;
  description: string;
  costs: {
    power?: number;
    water?: number;
    waste?: number;
  };
  benefits: {
    innovation?: number;
    happiness?: number;
    eco?: number; // Reduces bad stats
  };
}

export interface LevelConfig {
  title: string;
  description: string;
  resourceFocus: keyof Resources;
  projects: ProjectCard[];
  miniGame: 'SOLAR' | 'PIPES' | 'SORT';
}

export interface GameState {
  currentScene: Scene;
  resources: Resources;
  completedLevels: string[];
  lastFeedback: string | null;
}