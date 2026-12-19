export interface NavItem {
  id: string;
  label: string;
  icon?: string;
}

export interface ProblemCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  impact: string;
}

export interface ObjectiveItem {
  number: string;
  title: string;
  description: string;
  keyAspects: string[];
}

export interface ModuleItem {
  id: string;
  moduleNumber: number;
  title: string;
  tagline: string;
  description: string;
  techDetails: string[];
  keyComponents: string[];
  imageSrc?: string;
  figureCaption?: string;
}

export interface TechItem {
  name: string;
  category: 'Programming & GUI' | 'AI & Computer Vision' | 'Database' | 'Communication & Reporting' | 'Algorithms & ML';
  role: string;
  description: string;
  badge: string;
}

export interface FlowStep {
  step: number;
  title: string;
  category: 'Input' | 'Database' | 'Vision Engine' | 'Logging & Analytics' | 'System State';
  description: string;
  details: string;
}

export interface FutureScopeItem {
  number: string;
  title: string;
  description: string;
  icon: string;
}
