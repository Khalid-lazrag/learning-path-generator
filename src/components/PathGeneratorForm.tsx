/**
 * Learning Path Generator Form Component
 * 
 * Allows users to create customized learning paths based on their preferences
 */

'use client';

import { useState } from 'react';
import { BookOpen, Target, Clock, User } from 'lucide-react';
import type { GenerationRequest, DifficultyLevel, TimeCommitment, LearningStyle, ResourceType } from '@/types';

interface PathGeneratorFormProps {
  onGenerate: (request: GenerationRequest) => Promise<void>;
  isLoading: boolean;
}

export default function PathGeneratorForm({ onGenerate, isLoading }: PathGeneratorFormProps) {
  const [formData, setFormData] = useState<GenerationRequest>({
    topic: '',
    currentLevel: 'beginner',
    targetLevel: 'intermediate',
    timeCommitment: 'moderate',
    learningStyle: 'visual',
    specificGoals: [],
    existingKnowledge: [],
    preferredResourceTypes: []
  });

  const [currentGoal, setCurrentGoal] = useState('');
  const [currentKnowledge, setCurrentKnowledge] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic.trim()) return;
    
    await onGenerate(formData);
  };

  const addGoal = () => {
    if (currentGoal.trim() && !formData.specificGoals.includes(currentGoal.trim())) {
      setFormData(prev => ({
        ...prev,
        specificGoals: [...prev.specificGoals, currentGoal.trim()]
      }));
      setCurrentGoal('');
    }
  };

  const removeGoal = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      specificGoals: prev.specificGoals.filter(g => g !== goal)
    }));
  };

  const addKnowledge = () => {
    if (currentKnowledge.trim() && !formData.existingKnowledge.includes(currentKnowledge.trim())) {
      setFormData(prev => ({
        ...prev,
        existingKnowledge: [...prev.existingKnowledge, currentKnowledge.trim()]
      }));
      setCurrentKnowledge('');
    }
  };

  const removeKnowledge = (knowledge: string) => {
    setFormData(prev => ({
      ...prev,
      existingKnowledge: prev.existingKnowledge.filter(k => k !== knowledge)
    }));
  };

  const toggleResourceType = (type: ResourceType) => {
    setFormData(prev => ({
      ...prev,
      preferredResourceTypes: prev.preferredResourceTypes.includes(type)
        ? prev.preferredResourceTypes.filter(t => t !== type)
        : [...prev.preferredResourceTypes, type]
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Generate Your Learning Path</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Topic Input */}
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
            What do you want to learn?
          </label>
          <input
            type="text"
            id="topic"
            value={formData.topic}
            onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
            placeholder="e.g., Web Development, Data Science, Mobile App Development"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Skill Levels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Level
            </label>
            <select
              value={formData.currentLevel}
              onChange={(e) => setFormData(prev => ({ ...prev, currentLevel: e.target.value as DifficultyLevel }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Level
            </label>
            <select
              value={formData.targetLevel}
              onChange={(e) => setFormData(prev => ({ ...prev, targetLevel: e.target.value as DifficultyLevel }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Time Commitment and Learning Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="inline h-4 w-4 mr-1" />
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
              <User className="inline h-4 w-4 mr-1" />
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
        </div>

        {/* Specific Goals */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Target className="inline h-4 w-4 mr-1" />
            Specific Goals (Optional)
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={currentGoal}
              onChange={(e) => setCurrentGoal(e.target.value)}
              placeholder="e.g., Build a portfolio website"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addGoal())}
            />
            <button
              type="button"
              onClick={addGoal}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.specificGoals.map((goal, index) => (
              <span
                key={index}
                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-1"
              >
                {goal}
                <button
                  type="button"
                  onClick={() => removeGoal(goal)}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Existing Knowledge */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Existing Knowledge (Optional)
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={currentKnowledge}
              onChange={(e) => setCurrentKnowledge(e.target.value)}
              placeholder="e.g., HTML, CSS, Basic JavaScript"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKnowledge())}
            />
            <button
              type="button"
              onClick={addKnowledge}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.existingKnowledge.map((knowledge, index) => (
              <span
                key={index}
                className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-1"
              >
                {knowledge}
                <button
                  type="button"
                  onClick={() => removeKnowledge(knowledge)}
                  className="ml-1 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Preferred Resource Types */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preferred Resource Types (Optional)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {(['article', 'video', 'exercise', 'quiz', 'project', 'book', 'course'] as ResourceType[]).map((type) => (
              <label key={type} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.preferredResourceTypes.includes(type)}
                  onChange={() => toggleResourceType(type)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 capitalize">{type}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !formData.topic.trim()}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Generating Learning Path...
            </>
          ) : (
            <>
              <BookOpen className="h-5 w-5" />
              Generate Learning Path
            </>
          )}
        </button>
      </form>
    </div>
  );
}
