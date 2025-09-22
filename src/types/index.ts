/**
 * Core data types for the Learning Path Generator application
 * 
 * These interfaces define the structure of learning paths, modules, resources,
 * and user progress tracking throughout the application.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  learningStyle: LearningStyle;
  timeCommitment: TimeCommitment;
  difficulty: DifficultyLevel;
  topics: string[];
}

export type LearningStyle = 'visual' | 'auditory' | 'kinesthetic' | 'reading';
export type TimeCommitment = 'casual' | 'moderate' | 'intensive';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type ResourceType = 'article' | 'video' | 'exercise' | 'quiz' | 'project' | 'book' | 'course';
export type ModuleStatus = 'not-started' | 'in-progress' | 'completed' | 'skipped';

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  topic: string;
  difficulty: DifficultyLevel;
  estimatedHours: number;
  modules: Module[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  isCustomGenerated: boolean;
  userId?: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  estimatedMinutes: number;
  learningObjectives: string[];
  resources: Resource[];
  prerequisites: string[];
  skills: string[];
  isOptional: boolean;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  url?: string;
  content?: string;
  estimatedMinutes: number;
  difficulty: DifficultyLevel;
  tags: string[];
  rating?: number;
  source: string;
}

export interface UserProgress {
  id: string;
  userId: string;
  learningPathId: string;
  moduleProgress: ModuleProgress[];
  overallProgress: number;
  timeSpent: number;
  startedAt: Date;
  lastAccessedAt: Date;
  completedAt?: Date;
  notes: string[];
}

export interface ModuleProgress {
  moduleId: string;
  status: ModuleStatus;
  progress: number;
  timeSpent: number;
  resourcesCompleted: string[];
  startedAt?: Date;
  completedAt?: Date;
  notes: string;
  rating?: number;
}

export interface LearningGoal {
  id: string;
  title: string;
  description: string;
  targetSkills: string[];
  timeframe: number; // days
  priority: 'low' | 'medium' | 'high';
  learningPathIds: string[];
  progress: number;
  createdAt: Date;
  targetDate?: Date;
}

export interface GenerationRequest {
  topic: string;
  currentLevel: DifficultyLevel;
  targetLevel: DifficultyLevel;
  timeCommitment: TimeCommitment;
  learningStyle: LearningStyle;
  specificGoals: string[];
  existingKnowledge: string[];
  preferredResourceTypes: ResourceType[];
}

export interface GenerationResponse {
  learningPath: LearningPath;
  alternativePaths?: LearningPath[];
  estimatedCompletion: {
    days: number;
    hours: number;
  };
  recommendations: string[];
}

export interface Analytics {
  totalTimeSpent: number;
  pathsCompleted: number;
  pathsInProgress: number;
  averageCompletionRate: number;
  favoriteTopics: string[];
  learningStreak: number;
  weeklyProgress: number[];
  monthlyStats: {
    pathsStarted: number;
    modulesCompleted: number;
    hoursLearned: number;
  };
}

export interface Recommendation {
  id: string;
  type: 'path' | 'module' | 'resource' | 'skill';
  title: string;
  description: string;
  reason: string;
  confidence: number;
  targetId: string;
  createdAt: Date;
}
