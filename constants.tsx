
import { EnvironmentType, Environment } from './types';

export const ENVIRONMENTS: Record<EnvironmentType, Environment> = {
  [EnvironmentType.STABLE]: {
    type: EnvironmentType.STABLE,
    resourceAvailability: 0.9,
    predictability: 0.95,
    riskLevel: 0.05,
    socialComplexity: 0.1,
    entropyGradient: 0.1
  },
  [EnvironmentType.CHAOTIC]: {
    type: EnvironmentType.CHAOTIC,
    resourceAvailability: 0.4,
    predictability: 0.2,
    riskLevel: 0.5,
    socialComplexity: 0.3,
    entropyGradient: 0.8
  },
  [EnvironmentType.HOSTILE]: {
    type: EnvironmentType.HOSTILE,
    resourceAvailability: 0.2,
    predictability: 0.4,
    riskLevel: 0.9,
    socialComplexity: 0.5,
    entropyGradient: 0.6
  },
  [EnvironmentType.RICH]: {
    type: EnvironmentType.RICH,
    resourceAvailability: 0.8,
    predictability: 0.6,
    riskLevel: 0.2,
    socialComplexity: 0.7,
    entropyGradient: 0.4
  },
  [EnvironmentType.SOCIAL]: {
    type: EnvironmentType.SOCIAL,
    resourceAvailability: 0.6,
    predictability: 0.5,
    riskLevel: 0.3,
    socialComplexity: 0.95,
    entropyGradient: 0.5
  }
};

export const POPULATION_SIZE = 24; // Per agent type (Total 72 agents)
export const INITIAL_ENERGY = 100;
export const SURVIVAL_THRESHOLD = 30;
export const STABILITY_WINDOW = 20; 
export const ROTATION_INTERVAL = 100; 
