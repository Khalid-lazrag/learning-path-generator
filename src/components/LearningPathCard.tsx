/**
 * Learning Path Card Component
 * 
 * Displays a learning path with progress tracking and module navigation
 */

'use client';

import { useState } from 'react';
import { 
  BookOpen, 
  Clock, 
  Target, 
  CheckCircle, 
  Circle, 
  Play, 
  ChevronDown, 
  ChevronRight,
  Award,
  Calendar
} from 'lucide-react';
import type { LearningPath, UserProgress, Module } from '@/types';

interface LearningPathCardProps {
  learningPath: LearningPath;
  userProgress?: UserProgress;
  onStartPath?: (pathId: string) => void;
  onModuleClick?: (moduleId: string) => void;
  onCompleteModule?: (moduleId: string) => void;
}

export default function LearningPathCard({ 
  learningPath, 
  userProgress, 
  onStartPath,
  onModuleClick,
  onCompleteModule
}: LearningPathCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isStarted = !!userProgress;
  const isCompleted = userProgress?.completedAt;
  const progress = userProgress?.overallProgress || 0;
  
  const getModuleStatus = (moduleId: string) => {
    return userProgress?.moduleProgress.find(mp => mp.moduleId === moduleId);
  };

  const getModuleIcon = (moduleId: string) => {
    const status = getModuleStatus(moduleId);
    if (!status || status.status === 'not-started') {
      return <Circle className="h-5 w-5 text-gray-400" />;
    }
    if (status.status === 'completed') {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    return <Play className="h-5 w-5 text-blue-500" />;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getStatusColor = () => {
    if (isCompleted) return 'text-green-600 bg-green-50 border-green-200';
    if (isStarted) return 'text-blue-600 bg-blue-50 border-blue-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getStatusText = () => {
    if (isCompleted) return 'Completed';
    if (isStarted) return `${progress}% Complete`;
    return 'Not Started';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-blue-600 font-medium">{learningPath.topic}</span>
              {learningPath.isCustomGenerated && (
                <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                  AI Generated
                </span>
              )}
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {learningPath.title}
            </h3>
            
            <p className="text-gray-600 mb-4">
              {learningPath.description}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {learningPath.tags.map((tag, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Metadata */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{learningPath.estimatedHours}h estimated</span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="h-4 w-4" />
                <span className="capitalize">{learningPath.difficulty}</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="h-4 w-4" />
                <span>{learningPath.modules.length} modules</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Created {new Date(learningPath.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className={`px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        </div>

        {/* Progress Bar */}
        {isStarted && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 mt-4">
          {!isStarted ? (
            <button
              onClick={() => onStartPath?.(learningPath.id)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              Start Learning
            </button>
          ) : (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 flex items-center gap-2"
            >
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              {isExpanded ? 'Hide' : 'Show'} Modules
            </button>
          )}
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-blue-600 px-4 py-2 rounded-md hover:bg-blue-50 flex items-center gap-2"
          >
            <BookOpen className="h-4 w-4" />
            View Details
          </button>
        </div>
      </div>

      {/* Modules List */}
      {isExpanded && (
        <div className="p-6 bg-gray-50">
          <h4 className="font-semibold text-gray-900 mb-4">Modules</h4>
          <div className="space-y-3">
            {learningPath.modules
              .sort((a, b) => a.order - b.order)
              .map((module: Module) => {
                const moduleStatus = getModuleStatus(module.id);
                const canAccess = !moduleStatus || 
                  moduleStatus.status !== 'not-started' || 
                  module.prerequisites.length === 0 ||
                  module.prerequisites.every(prereq => {
                    const prereqModule = learningPath.modules.find(m => m.title === prereq);
                    if (!prereqModule) return true;
                    const prereqStatus = getModuleStatus(prereqModule.id);
                    return prereqStatus?.status === 'completed';
                  });

                return (
                  <div
                    key={module.id}
                    className={`p-4 bg-white rounded-lg border ${
                      canAccess ? 'border-gray-200 hover:border-blue-300 cursor-pointer' : 'border-gray-100 opacity-60'
                    }`}
                    onClick={() => canAccess && onModuleClick?.(module.id)}
                  >
                    <div className="flex items-start gap-3">
                      {getModuleIcon(module.id)}
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h5 className="font-medium text-gray-900">
                            {module.order}. {module.title}
                          </h5>
                          <span className="text-sm text-gray-500">
                            {formatDuration(module.estimatedMinutes)}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 mt-1">
                          {module.description}
                        </p>

                        {/* Learning Objectives */}
                        {module.learningObjectives.length > 0 && (
                          <div className="mt-2">
                            <div className="text-xs text-gray-500 mb-1">Learning Objectives:</div>
                            <ul className="text-xs text-gray-600 list-disc list-inside">
                              {module.learningObjectives.slice(0, 2).map((objective, index) => (
                                <li key={index}>{objective}</li>
                              ))}
                              {module.learningObjectives.length > 2 && (
                                <li>+{module.learningObjectives.length - 2} more...</li>
                              )}
                            </ul>
                          </div>
                        )}

                        {/* Resources Count */}
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-gray-500">
                            {module.resources.length} resources
                          </span>
                          
                          {moduleStatus && moduleStatus.status === 'in-progress' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onCompleteModule?.(module.id);
                              }}
                              className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                            >
                              Mark Complete
                            </button>
                          )}
                        </div>

                        {/* Prerequisites */}
                        {module.prerequisites.length > 0 && (
                          <div className="mt-2 text-xs text-gray-500">
                            Prerequisites: {module.prerequisites.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
