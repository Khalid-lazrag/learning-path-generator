/**
 * Analytics Dashboard Component
 * 
 * Displays user learning analytics, progress charts, and insights
 */

'use client';

import { TrendingUp, Clock, Target, Award, BarChart3 } from 'lucide-react';
import type { Analytics, UserProgress, LearningPath } from '@/types';

interface AnalyticsDashboardProps {
  analytics: Analytics | null;
  userProgress: UserProgress[];
  learningPaths: LearningPath[];
}

export default function AnalyticsDashboard({ 
  analytics, 
  userProgress, 
  learningPaths 
}: AnalyticsDashboardProps) {
  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Analytics Data</h3>
        <p className="text-gray-600">
          Start learning to see your progress analytics and insights.
        </p>
      </div>
    );
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getStreakMessage = () => {
    if (analytics.learningStreak === 0) {
      return "Start your learning streak today!";
    } else if (analytics.learningStreak === 1) {
      return "Great start! Keep it going.";
    } else if (analytics.learningStreak < 7) {
      return "Building momentum!";
    } else if (analytics.learningStreak < 30) {
      return "Excellent consistency!";
    } else {
      return "Amazing dedication!";
    }
  };

  const recentActivity = userProgress
    .filter(up => up.lastAccessedAt)
    .sort((a, b) => new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime())
    .slice(0, 5)
    .map(up => ({
      ...up,
      path: learningPaths.find(lp => lp.id === up.learningPathId)
    }));

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          icon={<Clock className="h-6 w-6 text-blue-600" />}
          title="Total Learning Time"
          value={formatTime(analytics.totalTimeSpent)}
          subtitle="Across all paths"
          color="blue"
        />
        
        <MetricCard
          icon={<Target className="h-6 w-6 text-green-600" />}
          title="Paths Completed"
          value={analytics.pathsCompleted.toString()}
          subtitle={`${analytics.pathsInProgress} in progress`}
          color="green"
        />
        
        <MetricCard
          icon={<TrendingUp className="h-6 w-6 text-purple-600" />}
          title="Average Completion"
          value={`${analytics.averageCompletionRate}%`}
          subtitle="Across all paths"
          color="purple"
        />
        
        <MetricCard
          icon={<Award className="h-6 w-6 text-orange-600" />}
          title="Learning Streak"
          value={`${analytics.learningStreak} days`}
          subtitle={getStreakMessage()}
          color="orange"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Progress</h3>
          <div className="space-y-3">
            {analytics.weeklyProgress.map((progress, index) => {
              const date = new Date();
              date.setDate(date.getDate() - (6 - index));
              const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
              
              return (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 w-12">{dayName}</span>
                  <div className="flex-1 mx-3">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-900 w-12 text-right">{progress}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Stats */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">This Month</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Target className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Paths Started</span>
              </div>
              <span className="text-xl font-bold text-blue-600">
                {analytics.monthlyStats.pathsStarted}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-900">Modules Completed</span>
              </div>
              <span className="text-xl font-bold text-green-600">
                {analytics.monthlyStats.modulesCompleted}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-purple-600" />
                <span className="text-sm font-medium text-gray-900">Hours Learned</span>
              </div>
              <span className="text-xl font-bold text-purple-600">
                {analytics.monthlyStats.hoursLearned}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Favorite Topics */}
      {analytics.favoriteTopics.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Learning Interests</h3>
          <div className="flex flex-wrap gap-3">
            {analytics.favoriteTopics.map((topic, index) => (
              <span
                key={index}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium"
              >
                #{index + 1} {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    activity.completedAt ? 'bg-green-500' : 'bg-blue-500'
                  }`} />
                  <div>
                    <div className="font-medium text-gray-900">
                      {activity.path?.title || 'Unknown Path'}
                    </div>
                    <div className="text-sm text-gray-600">
                      {activity.overallProgress}% complete
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    {formatTime(activity.timeSpent)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(activity.lastAccessedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Metric Card Component
function MetricCard({ 
  icon, 
  title, 
  value, 
  subtitle, 
  color 
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    purple: 'bg-purple-50 border-purple-200',
    orange: 'bg-orange-50 border-orange-200'
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 border ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {icon}
            <h3 className="text-sm font-medium text-gray-900">{title}</h3>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
          <div className="text-sm text-gray-600">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}
