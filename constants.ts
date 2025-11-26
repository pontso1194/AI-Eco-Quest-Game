import { ProjectCard, LevelConfig } from './types';
import { Lightbulb, Droplets, Trash2, Cpu, Leaf, Wind } from 'lucide-react';

export const INITIAL_RESOURCES = {
  power: 50,
  water: 50,
  waste: 20,
  innovation: 10,
  happiness: 80,
};

export const PROJECTS_POWER: ProjectCard[] = [
  {
    id: 'p1',
    title: 'New AI Research Lab',
    description: 'Massive compute power for breakthroughs.',
    costs: { power: 30, waste: 10 },
    benefits: { innovation: 40 },
  },
  {
    id: 'p2',
    title: 'Smart Traffic AI',
    description: 'Optimizes traffic lights to reduce city smog.',
    costs: { power: 10 },
    benefits: { happiness: 20, eco: 10 },
  },
  {
    id: 'p3',
    title: 'Global Climate Model',
    description: 'Predicts weather patterns to save crops.',
    costs: { power: 25 },
    benefits: { innovation: 30, happiness: 10 },
  },
  {
    id: 'p4',
    title: 'Green Data Center',
    description: 'Uses natural cooling and solar power.',
    costs: { power: 5 }, // Low cost
    benefits: { innovation: 15, eco: 20 },
  },
];

export const PROJECTS_WATER: ProjectCard[] = [
  {
    id: 'w1',
    title: 'AI Cooling System',
    description: 'Liquid cooling for servers.',
    costs: { water: 30 },
    benefits: { innovation: 30 },
  },
  {
    id: 'w2',
    title: 'AI Farm Irrigation',
    description: 'Precise water usage for crops.',
    costs: { power: 10 },
    benefits: { happiness: 20, eco: 25 }, // Reduces net water impact conceptually
  },
  {
    id: 'w3',
    title: 'Water Quality Monitor',
    description: 'Sensors to detect pollution early.',
    costs: { power: 5, waste: 5 },
    benefits: { happiness: 15, eco: 10 },
  },
];

export const PROJECTS_WASTE: ProjectCard[] = [
  {
    id: 'e1',
    title: 'Upgrade Neural Processors',
    description: 'Faster chips, but requires replacing old ones.',
    costs: { waste: 40 },
    benefits: { innovation: 50 },
  },
  {
    id: 'e2',
    title: 'AI Vision Chips',
    description: 'Embedded sensors for smart homes.',
    costs: { waste: 20, power: 10 },
    benefits: { happiness: 20, innovation: 20 },
  },
  {
    id: 'e3',
    title: 'AI Recycling Initiative',
    description: 'Robots that sort trash automatically.',
    costs: { power: 15 },
    benefits: { eco: 30, happiness: 10 },
  },
];

export const SCENARIO_OPTIONS = [
  {
    id: 'A',
    title: 'High-Power AI Suppression',
    description: 'Deploy massive autonomous drone swarms immediately. High energy cost.',
    impact: { power: 40, water: 0, waste: 10, happiness: 30 },
    text: "The fire was extinguished instantly, but the city grid flickered and browned out."
  },
  {
    id: 'B',
    title: 'AI-Optimized Drones',
    description: 'Smart routing for emergency crews. Balanced approach.',
    impact: { power: 20, water: 0, waste: 5, happiness: 20 },
    text: "Response was efficient. The fire was contained with minimal resource spikes."
  },
  {
    id: 'C',
    title: 'Conserve Resources',
    description: 'Rely on manual response teams. No AI cost, high risk.',
    impact: { power: 0, water: 0, waste: 0, happiness: -20 },
    text: "Resources were saved, but the fire spread further before being stopped, scaring citizens."
  },
];