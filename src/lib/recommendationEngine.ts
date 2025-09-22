/**
 * Recommendation Engine
 * 
 * Provides intelligent recommendations for learning paths, modules, and resources
 * based on user behavior, progress, and preferences.
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  Recommendation,
  UserProgress,
  LearningPath,
  Module,
  ModuleProgress,
  Resource,
  UserPreferences,
  Analytics
} from '@/types';

export class RecommendationEngine {

  /**
   * Generate personalized recommendations for a user
   */
  static generateRecommendations(
    userProgress: UserProgress[],
    learningPaths: LearningPath[],
    userPreferences: UserPreferences,
    analytics: Analytics
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Path recommendations
    recommendations.push(...this.recommendLearningPaths(
      userProgress, 
      learningPaths, 
      userPreferences, 
      analytics
    ));

    // Module recommendations
    recommendations.push(...this.recommendNextModules(userProgress, learningPaths));

    // Resource recommendations
    recommendations.push(...this.recommendResources(
      userProgress, 
      learningPaths, 
      userPreferences
    ));

    // Skill recommendations
    recommendations.push(...this.recommendSkills(userProgress, learningPaths, analytics));

    // Sort by confidence and return top recommendations
    return recommendations
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 10);
  }

  /**
   * Recommend new learning paths based on user interests and progress
   */
  private static recommendLearningPaths(
    userProgress: UserProgress[],
    allPaths: LearningPath[],
    preferences: UserPreferences,
    analytics: Analytics
  ): Recommendation[] {
    const completedPathIds = userProgress
      .filter(up => up.completedAt)
      .map(up => up.learningPathId);
    
    const inProgressPathIds = userProgress
      .filter(up => !up.completedAt && up.overallProgress > 0)
      .map(up => up.learningPathId);

    const availablePaths = allPaths.filter(path => 
      !completedPathIds.includes(path.id) && 
      !inProgressPathIds.includes(path.id)
    );

    const recommendations: Recommendation[] = [];

    // Recommend based on favorite topics
    for (const topic of analytics.favoriteTopics) {
      const topicPaths = availablePaths.filter(path => 
        path.topic.toLowerCase().includes(topic.toLowerCase()) ||
        path.tags.some(tag => tag.toLowerCase().includes(topic.toLowerCase()))
      );

      for (const path of topicPaths.slice(0, 2)) {
        recommendations.push({
          id: uuidv4(),
          type: 'path',
          title: path.title,
          description: path.description,
          reason: `Based on your interest in ${topic}`,
          confidence: 0.85,
          targetId: path.id,
          createdAt: new Date()
        });
      }
    }

    // Recommend based on user preferences
    const preferredPaths = availablePaths.filter(path =>
      preferences.topics.some(prefTopic => 
        path.topic.toLowerCase().includes(prefTopic.toLowerCase()) ||
        path.tags.includes(prefTopic.toLowerCase())
      )
    );

    for (const path of preferredPaths.slice(0, 2)) {
      recommendations.push({
        id: uuidv4(),
        type: 'path',
        title: path.title,
        description: path.description,
        reason: 'Matches your stated interests',
        confidence: 0.80,
        targetId: path.id,
        createdAt: new Date()
      });
    }

    // Recommend logical next steps (related paths)
    const completedPaths = allPaths.filter(path => completedPathIds.includes(path.id));
    for (const completedPath of completedPaths) {
      const relatedPaths = this.findRelatedPaths(completedPath, availablePaths);
      
      for (const relatedPath of relatedPaths.slice(0, 1)) {
        recommendations.push({
          id: uuidv4(),
          type: 'path',
          title: relatedPath.title,
          description: relatedPath.description,
          reason: `Natural progression from ${completedPath.title}`,
          confidence: 0.75,
          targetId: relatedPath.id,
          createdAt: new Date()
        });
      }
    }

    return recommendations;
  }

  /**
   * Recommend next modules to focus on
   */
  private static recommendNextModules(
    userProgress: UserProgress[],
    learningPaths: LearningPath[]
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    for (const progress of userProgress) {
      if (progress.completedAt) continue; // Skip completed paths

      const learningPath = learningPaths.find(lp => lp.id === progress.learningPathId);
      if (!learningPath) continue;

      // Find next module to work on
      const nextModule = this.getNextRecommendedModule(progress, learningPath);
      
      if (nextModule) {
        recommendations.push({
          id: uuidv4(),
          type: 'module',
          title: nextModule.title,
          description: nextModule.description,
          reason: 'Next module in your learning path',
          confidence: 0.90,
          targetId: nextModule.id,
          createdAt: new Date()
        });
      }

      // Recommend modules that are falling behind
      const behindModules = this.getModulesBehindSchedule(progress, learningPath);
      for (const behindModule of behindModules.slice(0, 1)) {
        recommendations.push({
          id: uuidv4(),
          type: 'module',
          title: behindModule.title,
          description: behindModule.description,
          reason: 'You might want to catch up on this module',
          confidence: 0.70,
          targetId: behindModule.id,
          createdAt: new Date()
        });
      }
    }

    return recommendations;
  }

  /**
   * Recommend specific resources
   */
  private static recommendResources(
    userProgress: UserProgress[],
    learningPaths: LearningPath[],
    preferences: UserPreferences
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    for (const progress of userProgress) {
      if (progress.completedAt) continue;

      const learningPath = learningPaths.find(lp => lp.id === progress.learningPathId);
      if (!learningPath) continue;

      // Find current module
      const currentModuleProgress = progress.moduleProgress.find(mp => 
        mp.status === 'in-progress' || (mp.status === 'not-started' && mp.progress === 0)
      );

      if (currentModuleProgress) {
        const currentModule = learningPath.modules.find(m => m.id === currentModuleProgress.moduleId);
        if (currentModule) {
          // Recommend next resource in current module
          const nextResource = this.getNextResource(currentModuleProgress, currentModule, preferences);
          
          if (nextResource) {
            recommendations.push({
              id: uuidv4(),
              type: 'resource',
              title: nextResource.title,
              description: nextResource.description,
              reason: 'Next resource in your current module',
              confidence: 0.85,
              targetId: nextResource.id,
              createdAt: new Date()
            });
          }
        }
      }
    }

    return recommendations;
  }

  /**
   * Recommend skills to develop
   */
  private static recommendSkills(
    userProgress: UserProgress[],
    learningPaths: LearningPath[],
    analytics: Analytics // eslint-disable-line @typescript-eslint/no-unused-vars
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Analyze completed modules to identify skill gaps
    const completedModules = this.getCompletedModules(userProgress, learningPaths);
    const skillFrequency = this.analyzeSkillFrequency(completedModules);

    // Recommend underrepresented skills
    const allSkills = this.getAllSkillsFromPaths(learningPaths);
    const underrepresentedSkills = allSkills.filter(skill => 
      !skillFrequency[skill] || skillFrequency[skill] < 2
    );

    for (const skill of underrepresentedSkills.slice(0, 3)) {
      recommendations.push({
        id: uuidv4(),
        type: 'skill',
        title: `Develop ${skill} skills`,
        description: `Consider learning more about ${skill} to round out your knowledge`,
        reason: 'Identified skill gap in your learning profile',
        confidence: 0.65,
        targetId: skill,
        createdAt: new Date()
      });
    }

    return recommendations;
  }

  /**
   * Find related learning paths based on tags and topics
   */
  private static findRelatedPaths(basePath: LearningPath, availablePaths: LearningPath[]): LearningPath[] {
    return availablePaths
      .map(path => ({
        path,
        similarity: this.calculatePathSimilarity(basePath, path)
      }))
      .filter(({ similarity }) => similarity > 0.3)
      .sort((a, b) => b.similarity - a.similarity)
      .map(({ path }) => path);
  }

  /**
   * Calculate similarity between two learning paths
   */
  private static calculatePathSimilarity(path1: LearningPath, path2: LearningPath): number {
    const tags1 = new Set(path1.tags);
    const tags2 = new Set(path2.tags);
    
    const intersection = new Set([...tags1].filter(tag => tags2.has(tag)));
    const union = new Set([...tags1, ...tags2]);
    
    const jaccardSimilarity = intersection.size / union.size;
    
    // Boost similarity if topics are related
    const topicSimilarity = path1.topic === path2.topic ? 0.3 : 0;
    
    return Math.min(1, jaccardSimilarity + topicSimilarity);
  }

  /**
   * Get next recommended module in a learning path
   */
  private static getNextRecommendedModule(
    progress: UserProgress,
    learningPath: LearningPath
  ): Module | null {
    // Find first incomplete module with prerequisites met
    for (const learningModule of learningPath.modules.sort((a, b) => a.order - b.order)) {
      const moduleProgress = progress.moduleProgress.find(mp => mp.moduleId === learningModule.id);
      
      if (!moduleProgress || moduleProgress.status === 'completed') continue;
      
      // Check if prerequisites are met
      const prerequisitesMet = learningModule.prerequisites.every(prereq => {
        const prereqModule = learningPath.modules.find(m => m.title === prereq);
        if (!prereqModule) return true;
        
        const prereqProgress = progress.moduleProgress.find(mp => mp.moduleId === prereqModule.id);
        return prereqProgress?.status === 'completed';
      });

      if (prerequisitesMet) {
        return learningModule;
      }
    }

    return null;
  }

  /**
   * Get modules that are behind schedule
   */
  private static getModulesBehindSchedule(
    progress: UserProgress,
    learningPath: LearningPath
  ): Module[] {
    // Simplified logic - in reality would consider target completion dates
    return learningPath.modules.filter(learningModule => {
      const moduleProgress = progress.moduleProgress.find(mp => mp.moduleId === learningModule.id);
      return moduleProgress && 
             moduleProgress.status === 'in-progress' && 
             moduleProgress.progress < 50; // Behind if less than 50% complete
    });
  }

  /**
   * Get next resource to work on in a module
   */
  private static getNextResource(
    moduleProgress: ModuleProgress,
    learningModule: Module,
    preferences: UserPreferences
  ): Resource | null {
    // Find first uncompleted resource, prioritizing by learning style
    const stylePreferences = this.getResourceTypePreferences(preferences.learningStyle);
    
    const uncompletedResources = learningModule.resources.filter(resource => 
      !moduleProgress.resourcesCompleted.includes(resource.id)
    );

    // Sort by learning style preference
    uncompletedResources.sort((a, b) => {
      const aIndex = stylePreferences.indexOf(a.type);
      const bIndex = stylePreferences.indexOf(b.type);
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });

    return uncompletedResources[0] || null;
  }

  /**
   * Get resource type preferences based on learning style
   */
  private static getResourceTypePreferences(learningStyle: string) {
    const preferences = {
      'visual': ['video', 'article', 'course'],
      'auditory': ['video', 'course', 'article'],
      'kinesthetic': ['project', 'exercise', 'quiz'],
      'reading': ['article', 'book', 'course']
    };
    
    return preferences[learningStyle as keyof typeof preferences] || ['article', 'video', 'course'];
  }

  /**
   * Get all completed modules across all user progress
   */
  private static getCompletedModules(
    userProgress: UserProgress[],
    learningPaths: LearningPath[]
  ): Module[] {
    const completedModules: Module[] = [];

    for (const progress of userProgress) {
      const learningPath = learningPaths.find(lp => lp.id === progress.learningPathId);
      if (!learningPath) continue;

      const completedModuleIds = progress.moduleProgress
        .filter(mp => mp.status === 'completed')
        .map(mp => mp.moduleId);

      const pathCompletedModules = learningPath.modules.filter(m => 
        completedModuleIds.includes(m.id)
      );

      completedModules.push(...pathCompletedModules);
    }

    return completedModules;
  }

  /**
   * Analyze frequency of skills in completed modules
   */
  private static analyzeSkillFrequency(modules: Module[]): Record<string, number> {
    const skillFrequency: Record<string, number> = {};

    for (const learningModule of modules) {
      for (const skill of learningModule.skills) {
        skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
      }
    }

    return skillFrequency;
  }

  /**
   * Get all unique skills from learning paths
   */
  private static getAllSkillsFromPaths(learningPaths: LearningPath[]): string[] {
    const allSkills = new Set<string>();

    for (const path of learningPaths) {
      for (const learningModule of path.modules) {
        for (const skill of learningModule.skills) {
          allSkills.add(skill);
        }
      }
    }

    return Array.from(allSkills);
  }
}
