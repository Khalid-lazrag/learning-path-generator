/**
 * Learning Path Generator
 * 
 * This module contains the core logic for generating personalized learning paths
 * based on user preferences, goals, and learning styles.
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  LearningPath,
  Module,
  Resource,
  GenerationRequest,
  GenerationResponse,
  DifficultyLevel,
  TimeCommitment,
  LearningStyle,
  ResourceType
} from '@/types';

/**
 * Predefined learning path templates for common topics
 * In a real application, this would be stored in a database
 */
const LEARNING_PATH_TEMPLATES: Record<string, Partial<LearningPath>> = {
  'web-development': {
    title: 'Full Stack Web Development',
    description: 'Learn to build modern web applications from frontend to backend',
    topic: 'Web Development',
    tags: ['javascript', 'react', 'node.js', 'database', 'frontend', 'backend']
  },
  'data-science': {
    title: 'Data Science Fundamentals',
    description: 'Master the fundamentals of data analysis, visualization, and machine learning',
    topic: 'Data Science',
    tags: ['python', 'pandas', 'matplotlib', 'machine-learning', 'statistics']
  },
  'mobile-development': {
    title: 'Mobile App Development',
    description: 'Build native and cross-platform mobile applications',
    topic: 'Mobile Development',
    tags: ['react-native', 'swift', 'kotlin', 'flutter', 'mobile-ui']
  },
  'machine-learning': {
    title: 'Machine Learning Engineer Path',
    description: 'Become proficient in machine learning algorithms and deployment',
    topic: 'Machine Learning',
    tags: ['python', 'tensorflow', 'pytorch', 'algorithms', 'deep-learning']
  },
  'cybersecurity': {
    title: 'Cybersecurity Specialist',
    description: 'Learn to protect systems and data from cyber threats',
    topic: 'Cybersecurity',
    tags: ['security', 'networking', 'penetration-testing', 'cryptography']
  }
};

/**
 * Resource database - in a real app, this would be dynamic and much larger
 */
const RESOURCE_DATABASE: Resource[] = [
  {
    id: uuidv4(),
    title: 'HTML & CSS Fundamentals',
    description: 'Learn the building blocks of web pages',
    type: 'course',
    estimatedMinutes: 180,
    difficulty: 'beginner',
    tags: ['html', 'css', 'frontend'],
    source: 'MDN Web Docs',
    rating: 4.8
  },
  {
    id: uuidv4(),
    title: 'JavaScript ES6+ Complete Guide',
    description: 'Master modern JavaScript features and best practices',
    type: 'course',
    estimatedMinutes: 300,
    difficulty: 'intermediate',
    tags: ['javascript', 'es6', 'programming'],
    source: 'JavaScript.info',
    rating: 4.9
  },
  {
    id: uuidv4(),
    title: 'React Hooks Deep Dive',
    description: 'Understanding React Hooks and functional components',
    type: 'article',
    estimatedMinutes: 45,
    difficulty: 'intermediate',
    tags: ['react', 'hooks', 'frontend'],
    source: 'React Documentation',
    rating: 4.7
  },
  {
    id: uuidv4(),
    title: 'Build a Todo App with React',
    description: 'Hands-on project to practice React fundamentals',
    type: 'project',
    estimatedMinutes: 240,
    difficulty: 'beginner',
    tags: ['react', 'project', 'practice'],
    source: 'freeCodeCamp',
    rating: 4.6
  },
  {
    id: uuidv4(),
    title: 'Node.js and Express Basics',
    description: 'Build server-side applications with Node.js',
    type: 'course',
    estimatedMinutes: 200,
    difficulty: 'intermediate',
    tags: ['nodejs', 'express', 'backend'],
    source: 'Node.js Documentation',
    rating: 4.5
  }
];

/**
 * Generates a customized learning path based on user requirements
 */
export class LearningPathGenerator {
  
  /**
   * Generate a personalized learning path
   */
  static async generatePath(request: GenerationRequest): Promise<GenerationResponse> {
    const pathId = uuidv4();
    const template = this.findBestTemplate(request.topic);
    
    const modules = await this.generateModules(request);
    const estimatedHours = this.calculateEstimatedHours(modules, request.timeCommitment);
    
    const learningPath: LearningPath = {
      id: pathId,
      title: template?.title || `${request.topic} Learning Path`,
      description: template?.description || `Personalized learning path for ${request.topic}`,
      topic: request.topic,
      difficulty: request.currentLevel,
      estimatedHours,
      modules,
      tags: template?.tags || [request.topic.toLowerCase()],
      createdAt: new Date(),
      updatedAt: new Date(),
      isCustomGenerated: true
    };

    const estimatedCompletion = this.calculateCompletion(learningPath, request.timeCommitment);
    const recommendations = this.generateRecommendations(request);

    return {
      learningPath,
      estimatedCompletion,
      recommendations
    };
  }

  /**
   * Find the best template based on topic
   */
  private static findBestTemplate(topic: string): Partial<LearningPath> | undefined {
    const normalizedTopic = topic.toLowerCase().replace(/\s+/g, '-');
    return LEARNING_PATH_TEMPLATES[normalizedTopic] || 
           Object.values(LEARNING_PATH_TEMPLATES).find(template => 
             template.tags?.some(tag => topic.toLowerCase().includes(tag))
           );
  }

  /**
   * Generate modules based on user requirements
   */
  private static async generateModules(request: GenerationRequest): Promise<Module[]> {
    const modules: Module[] = [];
    const skillProgression = this.getSkillProgression(request);
    
    for (let i = 0; i < skillProgression.length; i++) {
      const skill = skillProgression[i];
      const learningModule: Module = {
        id: uuidv4(),
        title: skill.title,
        description: skill.description,
        order: i + 1,
        estimatedMinutes: skill.estimatedMinutes,
        learningObjectives: skill.objectives,
        resources: this.selectResources(skill.tags, request),
        prerequisites: i > 0 ? [skillProgression[i - 1].title] : [],
        skills: skill.tags,
        isOptional: skill.isOptional || false
      };
      modules.push(learningModule);
    }

    return modules;
  }

  /**
   * Get skill progression based on topic and difficulty
   */
  private static getSkillProgression(request: GenerationRequest) {
    // This would be more sophisticated in a real application
    const baseSkills = [
      {
        title: 'Fundamentals',
        description: `Core concepts and basics of ${request.topic}`,
        estimatedMinutes: 120,
        objectives: ['Understand basic terminology', 'Learn fundamental concepts'],
        tags: [request.topic.toLowerCase(), 'fundamentals']
      },
      {
        title: 'Practical Application',
        description: 'Hands-on practice and exercises',
        estimatedMinutes: 180,
        objectives: ['Apply concepts in practice', 'Build small projects'],
        tags: [request.topic.toLowerCase(), 'practice', 'project']
      },
      {
        title: 'Advanced Topics',
        description: 'Deep dive into advanced concepts',
        estimatedMinutes: 240,
        objectives: ['Master advanced techniques', 'Understand best practices'],
        tags: [request.topic.toLowerCase(), 'advanced'],
        isOptional: request.currentLevel === 'beginner'
      }
    ];

    return baseSkills.filter(skill => 
      !skill.isOptional || request.targetLevel !== 'beginner'
    );
  }

  /**
   * Select appropriate resources for a module
   */
  private static selectResources(tags: string[], request: GenerationRequest): Resource[] {
    const matchingResources = RESOURCE_DATABASE.filter(resource => 
      tags.some(tag => resource.tags.includes(tag)) &&
      this.isDifficultyAppropriate(resource.difficulty, request.currentLevel)
    );

    // Prioritize based on learning style
    const prioritized = this.prioritizeByLearningStyle(matchingResources, request.learningStyle);
    
    // Return top 3 resources
    return prioritized.slice(0, 3);
  }

  /**
   * Check if resource difficulty is appropriate
   */
  private static isDifficultyAppropriate(resourceDifficulty: DifficultyLevel, userLevel: DifficultyLevel): boolean {
    const levels = ['beginner', 'intermediate', 'advanced'];
    const resourceIndex = levels.indexOf(resourceDifficulty);
    const userIndex = levels.indexOf(userLevel);
    
    // Allow resources at user level or one level higher
    return resourceIndex <= userIndex + 1;
  }

  /**
   * Prioritize resources based on learning style
   */
  private static prioritizeByLearningStyle(resources: Resource[], style: LearningStyle): Resource[] {
    const stylePreferences: Record<LearningStyle, ResourceType[]> = {
      'visual': ['video', 'article', 'course'],
      'auditory': ['video', 'course', 'article'],
      'kinesthetic': ['project', 'exercise', 'quiz'],
      'reading': ['article', 'book', 'course']
    };

    const preferredTypes = stylePreferences[style];
    
    return resources.sort((a, b) => {
      const aIndex = preferredTypes.indexOf(a.type);
      const bIndex = preferredTypes.indexOf(b.type);
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });
  }

  /**
   * Calculate estimated hours for completion
   */
  private static calculateEstimatedHours(modules: Module[], timeCommitment: TimeCommitment): number {
    const totalMinutes = modules.reduce((sum, module) => sum + module.estimatedMinutes, 0);
    const hours = totalMinutes / 60;
    
    // Adjust based on time commitment (affects pace and depth)
    const multipliers = {
      'casual': 1.5,
      'moderate': 1.2,
      'intensive': 1.0
    };
    
    return Math.round(hours * multipliers[timeCommitment]);
  }

  /**
   * Calculate completion timeline
   */
  private static calculateCompletion(path: LearningPath, timeCommitment: TimeCommitment) {
    const hoursPerWeek = {
      'casual': 3,
      'moderate': 8,
      'intensive': 20
    };

    const weeklyHours = hoursPerWeek[timeCommitment];
    const totalWeeks = Math.ceil(path.estimatedHours / weeklyHours);
    
    return {
      days: totalWeeks * 7,
      hours: path.estimatedHours
    };
  }

  /**
   * Generate helpful recommendations
   */
  private static generateRecommendations(request: GenerationRequest): string[] {
    const recommendations = [
      `Based on your ${request.learningStyle} learning style, focus on ${this.getStyleSpecificAdvice(request.learningStyle)}.`,
      `With ${request.timeCommitment} time commitment, aim for ${this.getTimeAdvice(request.timeCommitment)}.`,
      `Consider supplementing with ${this.getSupplementaryResources(request.topic)}.`
    ];

    if (request.existingKnowledge.length > 0) {
      recommendations.push(`Your existing knowledge in ${request.existingKnowledge.join(', ')} will help accelerate your progress.`);
    }

    return recommendations;
  }

  private static getStyleSpecificAdvice(style: LearningStyle): string {
    const advice = {
      'visual': 'video tutorials and diagrams',
      'auditory': 'podcasts and video lectures',
      'kinesthetic': 'hands-on projects and exercises',
      'reading': 'comprehensive articles and documentation'
    };
    return advice[style];
  }

  private static getTimeAdvice(commitment: TimeCommitment): string {
    const advice = {
      'casual': 'short, focused sessions 2-3 times per week',
      'moderate': 'regular study sessions with practical application',
      'intensive': 'daily practice with deep-dive sessions'
    };
    return advice[commitment];
  }

  private static getSupplementaryResources(topic: string): string {
    const resources = {
      'Web Development': 'coding bootcamps or online communities',
      'Data Science': 'Kaggle competitions and datasets',
      'Mobile Development': 'app store guidelines and design patterns',
      'Machine Learning': 'research papers and open-source projects',
      'Cybersecurity': 'capture-the-flag events and security forums'
    };
    return resources[topic as keyof typeof resources] || 'relevant online communities and forums';
  }
}
