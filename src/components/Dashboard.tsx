/**
 * Main Dashboard Component
 * 
 * Central hub for learning path management, progress tracking, and recommendations
 */

'use client';

import { useState } from 'react';
import { Plus, TrendingUp, Target, Lightbulb, User, Settings } from 'lucide-react';
import PathGeneratorForm from './PathGeneratorForm';
import LearningPathCard from './LearningPathCard';
import AnalyticsDashboard from './AnalyticsDashboard';
import RecommendationsPanel from './RecommendationsPanel';
import { useLearningPaths, useUserProgress, useRecommendations, useUserPreferences } from '@/hooks';
import type { UserPreferences, DifficultyLevel, TimeCommitment, LearningStyle } from '@/types';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'paths' | 'analytics' | 'recommendations'>('paths');
  const [showGeneratorForm, setShowGeneratorForm] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  // Custom hooks for state management
  const { 
    learningPaths, 
    isLoading: pathsLoading, 
    error: pathsError, 
    generatePath 
  } = useLearningPaths();
  
  const { 
    userProgress, 
    analytics, 
    startLearningPath, 
    updateModuleProgress 
  } = useUserProgress(learningPaths);
  
  const { 
    preferences, 
    setPreferences
  } = useUserPreferences();
  
  const { 
    recommendations, 
    isLoading: recommendationsLoading 
  } = useRecommendations(userProgress, learningPaths, preferences, analytics);

  // Mock user ID - in a real app, this would come from authentication
  const userId = 'user-123';

  const handleGeneratePath = async (request: Parameters<typeof generatePath>[0]) => {
    const newPath = await generatePath(request);
    if (newPath) {
      setShowGeneratorForm(false);
    }
  };

  const handleStartPath = (pathId: string) => {
    const path = learningPaths.find(p => p.id === pathId);
    if (path) {
      startLearningPath(userId, path);
    }
  };

  const handleModuleClick = (moduleId: string) => {
    // In a real app, this would navigate to the module detail page
    console.log('Opening module:', moduleId);
  };

  const handleCompleteModule = (moduleId: string) => {
    // Find which path this module belongs to
    for (const path of learningPaths) {
      if (path.modules.some(m => m.id === moduleId)) {
        updateModuleProgress(path.id, moduleId, { 
          status: 'completed', 
          progress: 100,
          completedAt: new Date()
        });
        break;
      }
    }
  };

  const handleSavePreferences = (newPreferences: UserPreferences) => {
    setPreferences(newPreferences);
    setShowPreferences(false);
  };

  // Check if user needs to set preferences
  const needsPreferences = !preferences;

  if (needsPreferences && !showPreferences) {
    return <PreferencesSetup onSave={handleSavePreferences} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Target className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Learning Path Generator</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowPreferences(true)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md"
                title="User Preferences"
              >
                <Settings className="h-5 w-5" />
              </button>
              
              <button
                onClick={() => setShowGeneratorForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                New Path
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('paths')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'paths'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <User className="inline h-4 w-4 mr-2" />
              My Learning Paths
            </button>
            
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analytics'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <TrendingUp className="inline h-4 w-4 mr-2" />
              Analytics
            </button>
            
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'recommendations'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Lightbulb className="inline h-4 w-4 mr-2" />
              Recommendations
              {recommendations.length > 0 && (
                <span className="ml-1 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                  {recommendations.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {pathsError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            Error: {pathsError}
          </div>
        )}

        {activeTab === 'paths' && (
          <div className="space-y-6">
            {learningPaths.length === 0 ? (
              <div className="text-center py-12">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Learning Paths Yet</h3>
                <p className="text-gray-600 mb-6">
                  Create your first personalized learning path to get started on your learning journey.
                </p>
                <button
                  onClick={() => setShowGeneratorForm(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 flex items-center gap-2 mx-auto"
                >
                  <Plus className="h-5 w-5" />
                  Create Your First Path
                </button>
              </div>
            ) : (
              <div className="grid gap-6">
                {learningPaths.map(path => (
                  <LearningPathCard
                    key={path.id}
                    learningPath={path}
                    userProgress={userProgress.find(up => up.learningPathId === path.id)}
                    onStartPath={handleStartPath}
                    onModuleClick={handleModuleClick}
                    onCompleteModule={handleCompleteModule}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard 
            analytics={analytics}
            userProgress={userProgress}
            learningPaths={learningPaths}
          />
        )}

        {activeTab === 'recommendations' && (
          <RecommendationsPanel 
            recommendations={recommendations}
            isLoading={recommendationsLoading}
            onStartPath={handleStartPath}
            onGeneratePath={() => setShowGeneratorForm(true)}
          />
        )}
      </main>

      {/* Modals */}
      {showGeneratorForm && (
        <Modal onClose={() => setShowGeneratorForm(false)}>
          <PathGeneratorForm
            onGenerate={handleGeneratePath}
            isLoading={pathsLoading}
          />
        </Modal>
      )}

      {showPreferences && preferences && (
        <Modal onClose={() => setShowPreferences(false)}>
          <PreferencesForm
            initialPreferences={preferences}
            onSave={handleSavePreferences}
            onCancel={() => setShowPreferences(false)}
          />
        </Modal>
      )}
    </div>
  );
}

// Modal Component
function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Configuration</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

// Preferences Setup Component
function PreferencesSetup({ onSave }: { onSave: (preferences: UserPreferences) => void }) {
  const [formData, setFormData] = useState({
    learningStyle: 'visual' as LearningStyle,
    timeCommitment: 'moderate' as TimeCommitment,
    difficulty: 'beginner' as DifficultyLevel,
    topics: [] as string[]
  });

  const [currentTopic, setCurrentTopic] = useState('');

  const addTopic = () => {
    if (currentTopic.trim() && !formData.topics.includes(currentTopic.trim())) {
      setFormData(prev => ({
        ...prev,
        topics: [...prev.topics, currentTopic.trim()]
      }));
      setCurrentTopic('');
    }
  };

  const removeTopic = (topic: string) => {
    setFormData(prev => ({
      ...prev,
      topics: prev.topics.filter(t => t !== topic)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-8">
        <div className="text-center mb-8">
          <User className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome!</h1>
          <p className="text-gray-600">Let&apos;s personalize your learning experience</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Learning Style
            </label>
            <select
              value={formData.learningStyle}
              onChange={(e) => setFormData(prev => ({ ...prev, learningStyle: e.target.value as LearningStyle }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="visual">Visual (videos, diagrams)</option>
              <option value="auditory">Auditory (podcasts, lectures)</option>
              <option value="kinesthetic">Hands-on (projects, exercises)</option>
              <option value="reading">Reading (articles, books)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Commitment
            </label>
            <select
              value={formData.timeCommitment}
              onChange={(e) => setFormData(prev => ({ ...prev, timeCommitment: e.target.value as TimeCommitment }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="casual">Casual (3 hours/week)</option>
              <option value="moderate">Moderate (8 hours/week)</option>
              <option value="intensive">Intensive (20+ hours/week)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              General Skill Level
            </label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value as DifficultyLevel }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interested Topics
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={currentTopic}
                onChange={(e) => setCurrentTopic(e.target.value)}
                placeholder="e.g., Web Development, Data Science"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
              />
              <button
                type="button"
                onClick={addTopic}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.topics.map((topic, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-1"
                >
                  {topic}
                  <button
                    type="button"
                    onClick={() => removeTopic(topic)}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700"
          >
            Save Preferences & Continue
          </button>
        </form>
      </div>
    </div>
  );
}

// Preferences Form Component
function PreferencesForm({ 
  initialPreferences, 
  onSave, 
  onCancel 
}: { 
  initialPreferences: UserPreferences;
  onSave: (preferences: UserPreferences) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState(initialPreferences);
  const [currentTopic, setCurrentTopic] = useState('');

  const addTopic = () => {
    if (currentTopic.trim() && !formData.topics.includes(currentTopic.trim())) {
      setFormData(prev => ({
        ...prev,
        topics: [...prev.topics, currentTopic.trim()]
      }));
      setCurrentTopic('');
    }
  };

  const removeTopic = (topic: string) => {
    setFormData(prev => ({
      ...prev,
      topics: prev.topics.filter(t => t !== topic)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Your Preferences</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Learning Style
          </label>
          <select
            value={formData.learningStyle}
            onChange={(e) => setFormData(prev => ({ ...prev, learningStyle: e.target.value as LearningStyle }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="visual">Visual</option>
            <option value="auditory">Auditory</option>
            <option value="kinesthetic">Hands-on</option>
            <option value="reading">Reading</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Time Commitment
          </label>
          <select
            value={formData.timeCommitment}
            onChange={(e) => setFormData(prev => ({ ...prev, timeCommitment: e.target.value as TimeCommitment }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="casual">Casual</option>
            <option value="moderate">Moderate</option>
            <option value="intensive">Intensive</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Interested Topics
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={currentTopic}
            onChange={(e) => setCurrentTopic(e.target.value)}
            placeholder="Add a topic"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
          />
          <button
            type="button"
            onClick={addTopic}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.topics.map((topic, index) => (
            <span
              key={index}
              className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-1"
            >
              {topic}
              <button
                type="button"
                onClick={() => removeTopic(topic)}
                className="ml-1 text-blue-600 hover:text-blue-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
}
