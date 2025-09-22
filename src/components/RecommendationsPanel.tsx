/**
 * Recommendations Panel Component
 * 
 * Displays AI-powered recommendations for learning paths, modules, and resources
 */

'use client';

import { Lightbulb, ArrowRight, Play, BookOpen, Target, Star, Plus } from 'lucide-react';
import type { Recommendation } from '@/types';

interface RecommendationsPanelProps {
  recommendations: Recommendation[];
  isLoading: boolean;
  onStartPath?: (pathId: string) => void;
  onGeneratePath?: () => void;
}

export default function RecommendationsPanel({ 
  recommendations, 
  isLoading, 
  onStartPath,
  onGeneratePath
}: RecommendationsPanelProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating personalized recommendations...</p>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className="text-center py-12">
        <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Yet</h3>
        <p className="text-gray-600 mb-6">
          Start a learning path to get personalized recommendations based on your progress and interests.
        </p>
        <button
          onClick={onGeneratePath}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 flex items-center gap-2 mx-auto"
        >
          <Plus className="h-5 w-5" />
          Create Your First Path
        </button>
      </div>
    );
  }

  const groupedRecommendations = recommendations.reduce((groups, rec) => {
    if (!groups[rec.type]) {
      groups[rec.type] = [];
    }
    groups[rec.type].push(rec);
    return groups;
  }, {} as Record<string, Recommendation[]>);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'path':
        return <BookOpen className="h-5 w-5" />;
      case 'module':
        return <Target className="h-5 w-5" />;
      case 'resource':
        return <Play className="h-5 w-5" />;
      case 'skill':
        return <Star className="h-5 w-5" />;
      default:
        return <Lightbulb className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'path':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'module':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'resource':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'skill':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case 'path':
        return 'Learning Paths';
      case 'module':
        return 'Modules';
      case 'resource':
        return 'Resources';
      case 'skill':
        return 'Skills';
      default:
        return 'General';
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <Lightbulb className="h-8 w-8 text-blue-600 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Personalized Recommendations</h2>
        <p className="text-gray-600">
          Based on your learning progress and preferences
        </p>
      </div>

      {Object.entries(groupedRecommendations).map(([type, recs]) => (
        <div key={type} className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className={`px-6 py-4 border-b border-gray-200 ${getTypeColor(type)}`}>
            <div className="flex items-center gap-3">
              {getTypeIcon(type)}
              <h3 className="text-lg font-semibold">{getTypeName(type)}</h3>
              <span className="bg-white bg-opacity-30 px-2 py-1 rounded-full text-sm">
                {recs.length}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              {recs.map((recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                  onStartPath={onStartPath}
                />
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Action Suggestion */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-600 text-white p-2 rounded-full">
            <Lightbulb className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Quick Tip</h3>
        </div>
        <p className="text-gray-700 mb-4">
          The more you learn and engage with the platform, the better our AI recommendations become. 
          Try completing modules and tracking your time to get more accurate suggestions.
        </p>
        <button
          onClick={onGeneratePath}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Create New Learning Path
        </button>
      </div>
    </div>
  );
}

// Individual Recommendation Card Component
function RecommendationCard({ 
  recommendation, 
  onStartPath 
}: {
  recommendation: Recommendation;
  onStartPath?: (pathId: string) => void;
}) {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-100';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  const handleAction = () => {
    if (recommendation.type === 'path' && onStartPath) {
      onStartPath(recommendation.targetId);
    } else {
      // For other types, you might want to navigate to specific pages
      console.log(`Taking action on ${recommendation.type}:`, recommendation.targetId);
    }
  };

  const getActionText = () => {
    switch (recommendation.type) {
      case 'path':
        return 'Start Path';
      case 'module':
        return 'View Module';
      case 'resource':
        return 'Access Resource';
      case 'skill':
        return 'Learn Skill';
      default:
        return 'View';
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-gray-900">{recommendation.title}</h4>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(recommendation.confidence)}`}>
              {getConfidenceText(recommendation.confidence)} Match
            </span>
          </div>
          
          <p className="text-gray-600 mb-3">{recommendation.description}</p>
          
          <div className="inline-flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            <Lightbulb className="h-4 w-4" />
            <span>{recommendation.reason}</span>
          </div>
        </div>

        <button
          onClick={handleAction}
          className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2 whitespace-nowrap"
        >
          {getActionText()}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
        <span>Confidence: {Math.round(recommendation.confidence * 100)}%</span>
        <span>Generated {new Date(recommendation.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
