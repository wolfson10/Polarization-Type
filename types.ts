export enum PolarizationType {
  LINEAR = 'Linear',
  CIRCULAR = 'Circular',
  ELLIPTICAL = 'Elliptical'
}

export enum Handedness {
  LEFT = 'Left-Handed (LHP)',
  RIGHT = 'Right-Handed (RHP)',
  NONE = 'None'
}

export enum PropagationDirection {
  PLUS_Z = 'Positive Z (+z)',
  MINUS_Z = 'Negative Z (-z)'
}

export interface WaveState {
  Ex: number; // Amplitude X
  Ey: number; // Amplitude Y
  phiX: number; // Phase X (degrees)
  phiY: number; // Phase Y (degrees)
  direction: PropagationDirection;
  omega: number; // Angular frequency (for visualization speed)
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  image?: string; // base64
  isError?: boolean;
}

export interface SimulationPreset {
  name: string;
  description: string;
  equation: string;
  state: WaveState;
}