
export interface User {
  username: string;
  email: string;
}

export interface ProblemAnalysis {
  restatement: string;
  keyObservations: string[];
  constraintsInterpretation: string;
  recommendedDataStructure: string;
}

export interface VisualState {
  label: string;
  data: (string | number)[];
  highlights: number[];
  pointers: { name: string; index: number }[];
  explanation: string;
}

export interface Approach {
  name: string;
  complexity: string;
  visualConcept: string;
  isOptimized: boolean;
}

export interface PseudocodeStep {
  line: string;
  visualEffect: string;
  isHighlighted: boolean;
}

export interface DSAResponse {
  analysis: ProblemAnalysis;
  approaches: Approach[];
  steps: VisualState[];
  pseudocode: PseudocodeStep[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  AUTH = 'AUTH'
}
