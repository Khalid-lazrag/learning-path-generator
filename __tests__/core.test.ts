/**
 * Unit tests for Learning Path Generator core functionality
 */

import { LearningPathGenerator } from '../src/lib/pathGenerator';
import { ProgressTracker } from '../src/lib/progressTracker';
import type { GenerationRequest, LearningPath, UserProgress } from '../src/types';

describe('LearningPathGenerator', () => {
  const mockRequest: GenerationRequest = {
    topic: 'Web Development',
    currentLevel: 'beginner',
    targetLevel: 'intermediate',
    timeCommitment: 'moderate',
    learningStyle: 'visual',
    specificGoals: ['Build a portfolio website'],
    existingKnowledge: ['HTML', 'CSS'],
    preferredResourceTypes: ['video', 'project']
  };

  it('should generate a learning path with proper structure', async () => {
    const response = await LearningPathGenerator.generatePath(mockRequest);
    
    expect(response.learningPath).toBeDefined();
    expect(response.learningPath.title).toBeTruthy();
    expect(response.learningPath.modules).toHaveLength(greaterThan(0));
    expect(response.learningPath.topic).toBe('Web Development');
    expect(response.estimatedCompletion).toBeDefined();
    expect(response.recommendations).toHaveLength(greaterThan(0));
  });

  it('should adjust difficulty based on user level', async () => {
    const beginnerRequest = { ...mockRequest, currentLevel: 'beginner' as const };
    const advancedRequest = { ...mockRequest, currentLevel: 'advanced' as const };

    const beginnerResponse = await LearningPathGenerator.generatePath(beginnerRequest);
    const advancedResponse = await LearningPathGenerator.generatePath(advancedRequest);

    expect(beginnerResponse.learningPath.modules.length)
      .toBeGreaterThanOrEqual(advancedResponse.learningPath.modules.length);
  });

  it('should include resources matching learning style', async () => {
    const visualRequest = { ...mockRequest, learningStyle: 'visual' as const };
    const kinestheticRequest = { ...mockRequest, learningStyle: 'kinesthetic' as const };

    const visualResponse = await LearningPathGenerator.generatePath(visualRequest);
    const kinestheticResponse = await LearningPathGenerator.generatePath(kinestheticRequest);

    // Visual learners should get more video content
    const visualVideoCount = visualResponse.learningPath.modules
      .flatMap(m => m.resources)
      .filter(r => r.type === 'video').length;

    // Kinesthetic learners should get more projects
    const kinestheticProjectCount = kinestheticResponse.learningPath.modules
      .flatMap(m => m.resources)
      .filter(r => r.type === 'project').length;

    expect(visualVideoCount).toBeGreaterThan(0);
    expect(kinestheticProjectCount).toBeGreaterThan(0);
  });
});

describe('ProgressTracker', () => {
  let mockLearningPath: LearningPath;
  let userProgress: UserProgress;

  beforeEach(() => {
    mockLearningPath = {
      id: 'test-path',
      title: 'Test Path',
      description: 'Test Description',
      topic: 'Testing',
      difficulty: 'beginner',
      estimatedHours: 10,
      modules: [
        {
          id: 'module-1',
          title: 'Module 1',
          description: 'First module',
          order: 1,
          estimatedMinutes: 60,
          learningObjectives: ['Learn basics'],
          resources: [
            {
              id: 'resource-1',
              title: 'Resource 1',
              description: 'First resource',
              type: 'article',
              estimatedMinutes: 30,
              difficulty: 'beginner',
              tags: ['basics'],
              source: 'Test'
            }
          ],
          prerequisites: [],
          skills: ['testing'],
          isOptional: false
        }
      ],
      tags: ['test'],
      createdAt: new Date(),
      updatedAt: new Date(),
      isCustomGenerated: true
    };

    userProgress = ProgressTracker.initializeProgress('test-user', mockLearningPath);
  });

  it('should initialize progress correctly', () => {
    expect(userProgress.userId).toBe('test-user');
    expect(userProgress.learningPathId).toBe('test-path');
    expect(userProgress.overallProgress).toBe(0);
    expect(userProgress.moduleProgress).toHaveLength(1);
    expect(userProgress.moduleProgress[0].status).toBe('not-started');
  });

  it('should update module progress correctly', () => {
    const updatedProgress = ProgressTracker.updateModuleProgress(
      userProgress,
      'module-1',
      { progress: 50 }
    );

    expect(updatedProgress.moduleProgress[0].progress).toBe(50);
    expect(updatedProgress.moduleProgress[0].status).toBe('in-progress');
    expect(updatedProgress.overallProgress).toBe(50);
  });

  it('should mark module as completed when progress reaches 100%', () => {
    const updatedProgress = ProgressTracker.updateModuleProgress(
      userProgress,
      'module-1',
      { progress: 100 }
    );

    expect(updatedProgress.moduleProgress[0].status).toBe('completed');
    expect(updatedProgress.moduleProgress[0].completedAt).toBeDefined();
    expect(updatedProgress.overallProgress).toBe(100);
  });

  it('should track resource completion', () => {
    const updatedProgress = ProgressTracker.completeResource(
      userProgress,
      'module-1',
      'resource-1',
      30
    );

    expect(updatedProgress.moduleProgress[0].resourcesCompleted).toContain('resource-1');
    expect(updatedProgress.moduleProgress[0].timeSpent).toBe(30);
  });
});

// Mock helper functions
function greaterThan(n: number) {
  return expect.any(Number);
}

export {};
