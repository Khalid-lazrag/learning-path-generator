/**
 * Custom React hooks for the Learning Path Generator
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import type {
  LearningPath,
  UserProgress,
  GenerationRequest,
  GenerationResponse,
  Analytics,
  Recommendation,
  UserPreferences
} from '@/types';
import { LearningPathGenerator } from '@/lib/pathGenerator';
import { ProgressTracker } from '@/lib/progressTracker';
import { RecommendationEngine } from '@/lib/recommendationEngine';

/**
 * Hook for managing learning paths
 */
export function useLearningPaths() {
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePath = useCallback(async (request: GenerationRequest): Promise<LearningPath | null> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response: GenerationResponse = await LearningPathGenerator.generatePath(request);
      const newPath = response.learningPath;
      
      setLearningPaths(prev => [...prev, newPath]);
      return newPath;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate learning path');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removePath = useCallback((pathId: string) => {
    setLearningPaths(prev => prev.filter(path => path.id !== pathId));
  }, []);

  return {
    learningPaths,
    isLoading,
    error,
    generatePath,
    removePath,
    setLearningPaths
  };
}

/**
 * Hook for managing user progress
 */
export function useUserProgress(learningPaths: LearningPath[]) {
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);

  const startLearningPath = useCallback((userId: string, learningPath: LearningPath) => {
    const newProgress = ProgressTracker.initializeProgress(userId, learningPath);
    setUserProgress(prev => [...prev, newProgress]);
    return newProgress;
  }, []);

  const updateModuleProgress = useCallback((
    learningPathId: string,
    moduleId: string,
    updates: Partial<import('@/types').ModuleProgress>
  ) => {
    setUserProgress(prev => prev.map(progress => {
      if (progress.learningPathId === learningPathId) {
        return ProgressTracker.updateModuleProgress(progress, moduleId, updates);
      }
      return progress;
    }));
  }, []);

  const completeResource = useCallback((
    learningPathId: string,
    moduleId: string,
    resourceId: string,
    timeSpent: number = 0
  ) => {
    setUserProgress(prev => prev.map(progress => {
      if (progress.learningPathId === learningPathId) {
        return ProgressTracker.completeResource(progress, moduleId, resourceId, timeSpent);
      }
      return progress;
    }));
  }, []);

  const analytics = useMemo(() => {
    if (userProgress.length === 0 || learningPaths.length === 0) return null;
    return ProgressTracker.generateAnalytics(userProgress, learningPaths);
  }, [userProgress, learningPaths]);

  return {
    userProgress,
    analytics,
    startLearningPath,
    updateModuleProgress,
    completeResource,
    setUserProgress
  };
}

/**
 * Hook for recommendations
 */
export function useRecommendations(
  userProgress: UserProgress[],
  learningPaths: LearningPath[],
  userPreferences: UserPreferences | null,
  analytics: Analytics | null
) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!userPreferences || !analytics || userProgress.length === 0) {
      setRecommendations([]);
      return;
    }

    setIsLoading(true);
    
    try {
      const newRecommendations = RecommendationEngine.generateRecommendations(
        userProgress,
        learningPaths,
        userPreferences,
        analytics
      );
      setRecommendations(newRecommendations);
    } catch (error) {
      console.error('Failed to generate recommendations:', error);
      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  }, [userProgress, learningPaths, userPreferences, analytics]);

  return {
    recommendations,
    isLoading
  };
}

/**
 * Hook for managing local storage persistence
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
}

/**
 * Hook for debouncing values (useful for search inputs)
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook for managing user preferences
 */
export function useUserPreferences() {
  const [preferences, setPreferences] = useLocalStorage<UserPreferences | null>('userPreferences', null);

  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    setPreferences(prev => prev ? { ...prev, ...updates } : null);
  }, [setPreferences]);

  const resetPreferences = useCallback(() => {
    setPreferences(null);
  }, [setPreferences]);

  return {
    preferences,
    setPreferences,
    updatePreferences,
    resetPreferences
  };
}

/**
 * Hook for timer functionality (useful for tracking time spent)
 */
export function useTimer() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    if (isRunning) {
      intervalId = setInterval(() => setTime(time => time + 1), 1000);
    }
    
    return () => clearInterval(intervalId);
  }, [isRunning]);

  const start = useCallback(() => setIsRunning(true), []);
  const stop = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => {
    setTime(0);
    setIsRunning(false);
  }, []);

  return {
    time,
    isRunning,
    start,
    stop,
    reset
  };
}
