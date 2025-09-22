/**
 * Progress Tracking Utilities
 * 
 * Handles user progress tracking, calculations, and persistence
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  UserProgress,
  ModuleProgress,
  LearningPath,
  Module,
  Analytics
} from '@/types';

export class ProgressTracker {
  
  /**
   * Initialize progress tracking for a new learning path
   */
  static initializeProgress(userId: string, learningPath: LearningPath): UserProgress {
    const moduleProgress: ModuleProgress[] = learningPath.modules.map(module => ({
      moduleId: module.id,
      status: 'not-started',
      progress: 0,
      timeSpent: 0,
      resourcesCompleted: [],
      notes: ''
    }));

    return {
      id: uuidv4(),
      userId,
      learningPathId: learningPath.id,
      moduleProgress,
      overallProgress: 0,
      timeSpent: 0,
      startedAt: new Date(),
      lastAccessedAt: new Date(),
      notes: []
    };
  }

  /**
   * Update progress for a specific module
   */
  static updateModuleProgress(
    userProgress: UserProgress,
    moduleId: string,
    updates: Partial<ModuleProgress>
  ): UserProgress {
    const moduleIndex = userProgress.moduleProgress.findIndex(
      mp => mp.moduleId === moduleId
    );

    if (moduleIndex === -1) {
      throw new Error(`Module ${moduleId} not found in progress tracking`);
    }

    const updatedModuleProgress = [...userProgress.moduleProgress];
    updatedModuleProgress[moduleIndex] = {
      ...updatedModuleProgress[moduleIndex],
      ...updates
    };

    // Auto-update status based on progress
    if (updates.progress !== undefined) {
      if (updates.progress === 100) {
        updatedModuleProgress[moduleIndex].status = 'completed';
        updatedModuleProgress[moduleIndex].completedAt = new Date();
      } else if (updates.progress > 0) {
        updatedModuleProgress[moduleIndex].status = 'in-progress';
        if (!updatedModuleProgress[moduleIndex].startedAt) {
          updatedModuleProgress[moduleIndex].startedAt = new Date();
        }
      }
    }

    const overallProgress = this.calculateOverallProgress(updatedModuleProgress);

    return {
      ...userProgress,
      moduleProgress: updatedModuleProgress,
      overallProgress,
      lastAccessedAt: new Date(),
      completedAt: overallProgress === 100 ? new Date() : undefined
    };
  }

  /**
   * Mark a resource as completed within a module
   */
  static completeResource(
    userProgress: UserProgress,
    moduleId: string,
    resourceId: string,
    timeSpent: number = 0
  ): UserProgress {
    const moduleProgress = userProgress.moduleProgress.find(mp => mp.moduleId === moduleId);
    if (!moduleProgress) {
      throw new Error(`Module ${moduleId} not found`);
    }

    if (!moduleProgress.resourcesCompleted.includes(resourceId)) {
      const updatedResources = [...moduleProgress.resourcesCompleted, resourceId];
      
      return this.updateModuleProgress(userProgress, moduleId, {
        resourcesCompleted: updatedResources,
        timeSpent: moduleProgress.timeSpent + timeSpent
      });
    }

    return userProgress;
  }

  /**
   * Calculate overall progress percentage
   */
  static calculateOverallProgress(moduleProgress: ModuleProgress[]): number {
    if (moduleProgress.length === 0) return 0;
    
    const totalProgress = moduleProgress.reduce((sum, mp) => sum + mp.progress, 0);
    return Math.round(totalProgress / moduleProgress.length);
  }

  /**
   * Calculate module progress based on completed resources
   */
  static calculateModuleProgress(moduleProgress: ModuleProgress, module: Module): number {
    const totalResources = module.resources.length;
    const completedResources = moduleProgress.resourcesCompleted.length;
    
    if (totalResources === 0) return 0;
    
    return Math.round((completedResources / totalResources) * 100);
  }

  /**
   * Get next recommended module
   */
  static getNextModule(userProgress: UserProgress, learningPath: LearningPath): Module | null {
    // Find the first module that's not completed
    const incompleteModule = userProgress.moduleProgress.find(
      mp => mp.status !== 'completed' && mp.status !== 'skipped'
    );

    if (!incompleteModule) return null;

    return learningPath.modules.find(m => m.id === incompleteModule.moduleId) || null;
  }

  /**
   * Check if prerequisites are met for a module
   */
  static arePrerequisitesMet(
    module: Module,
    userProgress: UserProgress,
    learningPath: LearningPath
  ): boolean {
    if (module.prerequisites.length === 0) return true;

    return module.prerequisites.every(prereqTitle => {
      const prereqModule = learningPath.modules.find(m => m.title === prereqTitle);
      if (!prereqModule) return false;

      const prereqProgress = userProgress.moduleProgress.find(mp => mp.moduleId === prereqModule.id);
      return prereqProgress?.status === 'completed';
    });
  }

  /**
   * Generate analytics for user progress
   */
  static generateAnalytics(userProgresses: UserProgress[], learningPaths: LearningPath[]): Analytics {
    const totalTimeSpent = userProgresses.reduce((sum, up) => sum + up.timeSpent, 0);
    const pathsCompleted = userProgresses.filter(up => up.completedAt).length;
    const pathsInProgress = userProgresses.filter(up => !up.completedAt && up.overallProgress > 0).length;
    
    const completionRates = userProgresses.map(up => up.overallProgress);
    const averageCompletionRate = completionRates.length > 0 
      ? completionRates.reduce((sum, rate) => sum + rate, 0) / completionRates.length 
      : 0;

    // Get favorite topics from completed paths
    const completedPaths = userProgresses
      .filter(up => up.completedAt)
      .map(up => learningPaths.find(lp => lp.id === up.learningPathId))
      .filter(Boolean) as LearningPath[];
    
    const topicCounts = completedPaths.reduce((counts, path) => {
      counts[path.topic] = (counts[path.topic] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);
    
    const favoriteTopics = Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([topic]) => topic);

    // Calculate learning streak (simplified)
    const learningStreak = this.calculateLearningStreak(userProgresses);

    // Generate weekly progress (last 7 days)
    const weeklyProgress = this.generateWeeklyProgress(userProgresses);

    return {
      totalTimeSpent,
      pathsCompleted,
      pathsInProgress,
      averageCompletionRate: Math.round(averageCompletionRate),
      favoriteTopics,
      learningStreak,
      weeklyProgress,
      monthlyStats: {
        pathsStarted: this.getPathsStartedThisMonth(userProgresses),
        modulesCompleted: this.getModulesCompletedThisMonth(userProgresses),
        hoursLearned: Math.round(this.getHoursLearnedThisMonth(userProgresses))
      }
    };
  }

  /**
   * Calculate learning streak in days
   */
  private static calculateLearningStreak(userProgresses: UserProgress[]): number {
    // Simplified streak calculation - count consecutive days with activity
    const today = new Date();
    let streak = 0;
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      
      const hasActivity = userProgresses.some(up => {
        const lastAccessed = new Date(up.lastAccessedAt);
        return lastAccessed.toDateString() === checkDate.toDateString();
      });

      if (hasActivity) {
        streak++;
      } else if (i === 0) {
        // If no activity today, streak is broken
        break;
      } else {
        // Allow one day gap
        continue;
      }
    }

    return streak;
  }

  /**
   * Generate weekly progress array
   */
  private static generateWeeklyProgress(userProgresses: UserProgress[]): number[] {
    const weeklyProgress = new Array(7).fill(0);
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);

      const dayProgress = userProgresses.reduce((sum, up) => {
        const lastAccessed = new Date(up.lastAccessedAt);
        if (lastAccessed.toDateString() === checkDate.toDateString()) {
          return sum + (up.overallProgress - (i > 0 ? 0 : 0)); // Simplified
        }
        return sum;
      }, 0);

      weeklyProgress[6 - i] = dayProgress;
    }

    return weeklyProgress;
  }

  private static getPathsStartedThisMonth(userProgresses: UserProgress[]): number {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    
    return userProgresses.filter(up => 
      new Date(up.startedAt) >= thisMonth
    ).length;
  }

  private static getModulesCompletedThisMonth(userProgresses: UserProgress[]): number {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    
    return userProgresses.reduce((count, up) => {
      return count + up.moduleProgress.filter(mp => 
        mp.completedAt && new Date(mp.completedAt) >= thisMonth
      ).length;
    }, 0);
  }

  private static getHoursLearnedThisMonth(userProgresses: UserProgress[]): number {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    
    return userProgresses.reduce((hours, up) => {
      if (new Date(up.lastAccessedAt) >= thisMonth) {
        return hours + (up.timeSpent / 60); // Convert minutes to hours
      }
      return hours;
    }, 0);
  }
}
