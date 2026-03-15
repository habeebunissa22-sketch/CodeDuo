'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Trophy,
  Target,
  Clock,
  CheckCircle,
  BookOpen,
  TrendingUp,
  Loader2,
} from 'lucide-react';

interface Dashboard {
  totalSessions: number;
  modulesCompleted: number;
  quizScores: number[];
  recentActivity: Array<{
    id: string;
    module: string;
    action: string;
    details?: string;
    createdAt: string;
  }>;
}

const achievements = [
  { id: 'first-session', name: 'First Step', description: 'Complete your first coaching session', icon: '🎯' },
  { id: 'three-sessions', name: 'Getting Started', description: 'Complete 3 coaching sessions', icon: '🚀' },
  { id: 'market-explorer', name: 'Market Explorer', description: 'Check 5 different stocks', icon: '📈' },
  { id: 'scheme-discoverer', name: 'Scheme Discoverer', description: 'Browse 10 government schemes', icon: '📄' },
  { id: 'quiz-master', name: 'Quiz Master', description: 'Score 90%+ on any quiz', icon: '🏆' },
];

const modules = [
  { id: 'budgeting', name: 'Budgeting Basics', progress: 0 },
  { id: 'saving', name: 'Saving Strategies', progress: 0 },
  { id: 'investing', name: 'Introduction to Investing', progress: 0 },
  { id: 'upi', name: 'UPI & Digital Payments', progress: 0 },
  { id: 'credit', name: 'Understanding Credit', progress: 0 },
];

export function ProgressTab() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/progress');
      const data = await res.json();
      setDashboard(data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  const avgQuizScore = dashboard?.quizScores?.length
    ? Math.round(dashboard.quizScores.reduce((a, b) => a + b, 0) / dashboard.quizScores.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm">Total Sessions</p>
                <p className="text-3xl font-bold">{dashboard?.totalSessions || 0}</p>
              </div>
              <Target className="w-8 h-8 text-emerald-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Modules Completed</p>
                <p className="text-3xl font-bold">{dashboard?.modulesCompleted || 0}</p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Avg Quiz Score</p>
                <p className="text-3xl font-bold">{avgQuizScore}%</p>
              </div>
              <Trophy className="w-8 h-8 text-purple-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Learning Streak</p>
                <p className="text-3xl font-bold">0 days</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modules Progress */}
      <Card className="bg-white border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-500" />
            Learning Modules
          </CardTitle>
          <CardDescription>Track your progress through financial literacy modules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {modules.map((module, index) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">{module.name}</span>
                <span className="text-sm text-slate-500">{module.progress}%</span>
              </div>
              <Progress value={module.progress} className="h-2" />
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="bg-white border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Achievements
          </CardTitle>
          <CardDescription>Unlock badges as you learn</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-4 rounded-lg bg-slate-50 border border-slate-200"
              >
                <div className="text-4xl mb-2 grayscale opacity-40">{achievement.icon}</div>
                <p className="font-medium text-sm text-slate-700">{achievement.name}</p>
                <p className="text-xs text-slate-500 mt-1">{achievement.description}</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="bg-white border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-slate-500" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dashboard?.recentActivity && dashboard.recentActivity.length > 0 ? (
            <div className="space-y-3">
              {dashboard.recentActivity.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-slate-50"
                >
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-700">{activity.action}</p>
                    <p className="text-sm text-slate-500">{activity.module}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDate(activity.createdAt)}
                  </span>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <Clock className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No activity yet. Start exploring to track your progress!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
