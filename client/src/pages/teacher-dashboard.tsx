import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Users, 
  Clock, 
  AlertTriangle, 
  Download, 
  RefreshCw,
  CheckCircle,
  BarChart3,
  LogOut
} from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

type QuizAttemptWithUser = {
  id: number;
  userId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  timeTaken: number | null;
  isCompleted: boolean;
  startedAt: string;
  completedAt: string | null;
  user: {
    id: string;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

export default function TeacherDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: quizAttempts, isLoading: attemptsLoading, refetch } = useQuery<QuizAttemptWithUser[]>({
    queryKey: ["/api/quiz-attempts"],
    enabled: isAuthenticated && user?.role === 'teacher',
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('/api/simple-auth/logout', {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: "Logged out successfully",
        description: "You have been logged out.",
      });
      // Force page reload to reset state
      window.location.reload();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated) {
    return <div data-testid="loading-spinner">Loading...</div>;
  }

  if (user?.role !== 'teacher') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
              <p className="text-gray-600">You need teacher permissions to access this dashboard.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedAttempts = quizAttempts?.filter(attempt => attempt.isCompleted) || [];
  const inProgressAttempts = quizAttempts?.filter(attempt => !attempt.isCompleted) || [];
  const totalStudents = new Set(quizAttempts?.map(attempt => attempt.userId)).size;
  const averageScore = completedAttempts.length > 0 
    ? Math.round(completedAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / completedAttempts.length)
    : 0;

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshed",
      description: "Quiz data has been updated.",
    });
  };

  const handleExport = () => {
    toast({
      title: "Export",
      description: "Quiz results export feature coming soon.",
    });
  };

  const formatTime = (seconds: number | null) => {
    if (!seconds) return "-";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return "bg-green-500";
    if (score >= 70) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage your HTML quiz and monitor student progress</p>
            </div>
            <div className="flex items-center space-x-4">
              <Card>
                <CardContent className="p-4">
                  <span className="text-sm text-gray-500">Total Students:</span>
                  <span data-testid="text-total-students" className="text-lg font-semibold text-gray-900 ml-1">{totalStudents}</span>
                </CardContent>
              </Card>
              <Button 
                variant="outline" 
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                data-testid="button-logout"
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>{logoutMutation.isPending ? "Logging out..." : "Logout"}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100">
                  <BookOpen className="text-primary h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Questions</p>
                  <p data-testid="text-total-questions" className="text-2xl font-semibold text-gray-900">25</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100">
                  <CheckCircle className="text-success h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p data-testid="text-completed-quizzes" className="text-2xl font-semibold text-gray-900">{completedAttempts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-100">
                  <Clock className="text-warning h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">In Progress</p>
                  <p data-testid="text-in-progress-quizzes" className="text-2xl font-semibold text-gray-900">{inProgressAttempts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-red-100">
                  <AlertTriangle className="text-accent h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Not Started</p>
                  <p data-testid="text-not-started-quizzes" className="text-2xl font-semibold text-gray-900">0</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Student Scores Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-gray-900">Student Scores & Performance</CardTitle>
              <div className="flex items-center space-x-2">
                <Button 
                  data-testid="button-export-scores"
                  onClick={handleExport}
                  variant="default"
                  size="sm"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
                <Button 
                  data-testid="button-refresh-scores"
                  onClick={handleRefresh}
                  variant="outline"
                  size="sm"
                  disabled={attemptsLoading}
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${attemptsLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {attemptsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading quiz attempts...</p>
              </div>
            ) : quizAttempts && quizAttempts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Questions Correct</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Taken</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed On</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {quizAttempts.map((attempt) => (
                      <tr key={attempt.id} data-testid={`row-student-${attempt.id}`} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={attempt.user.profileImageUrl || undefined} />
                              <AvatarFallback>
                                {attempt.user.firstName?.[0] || attempt.user.email?.[0] || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="ml-4">
                              <div data-testid={`text-student-name-${attempt.id}`} className="text-sm font-medium text-gray-900">
                                {attempt.user.firstName && attempt.user.lastName 
                                  ? `${attempt.user.firstName} ${attempt.user.lastName}`
                                  : attempt.user.email}
                              </div>
                              <div className="text-sm text-gray-500">{attempt.user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {attempt.isCompleted ? (
                            <div className="flex items-center">
                              <span data-testid={`text-score-${attempt.id}`} className={`text-2xl font-bold ${getScoreColor(attempt.score)}`}>
                                {attempt.score}%
                              </span>
                              <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full ${getScoreBgColor(attempt.score)}`}
                                  style={{ width: `${attempt.score}%` }}
                                ></div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">In Progress</span>
                          )}
                        </td>
                        <td data-testid={`text-correct-answers-${attempt.id}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {attempt.isCompleted ? `${attempt.correctAnswers}/${attempt.totalQuestions}` : `${attempt.correctAnswers}/${attempt.totalQuestions}`}
                        </td>
                        <td data-testid={`text-time-taken-${attempt.id}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatTime(attempt.timeTaken)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            data-testid={`badge-status-${attempt.id}`}
                            variant={attempt.isCompleted ? "default" : "secondary"}
                            className={attempt.isCompleted ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                          >
                            {attempt.isCompleted ? "Completed" : "In Progress"}
                          </Badge>
                        </td>
                        <td data-testid={`text-completed-date-${attempt.id}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(attempt.completedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Quiz Attempts Yet</h3>
                <p className="text-gray-600">Students haven't started taking quizzes yet. Share the platform with your students to get started.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
