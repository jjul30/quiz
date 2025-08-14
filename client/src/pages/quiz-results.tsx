import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  CheckCircle, 
  Clock, 
  Search, 
  RotateCcw, 
  Home,
  AlertTriangle,
  TrendingUp
} from "lucide-react";
import { useLocation } from "wouter";

type QuizAttempt = {
  id: number;
  userId: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  timeTaken: number | null;
  answers: Record<string, string>;
  isCompleted: boolean;
  startedAt: string;
  completedAt: string | null;
};

export default function QuizResults() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: userAttempts, isLoading: attemptsLoading } = useQuery<QuizAttempt[]>({
    queryKey: ["/api/quiz-attempts/user"],
    enabled: isAuthenticated,
    retry: false,
  });

  if (isLoading || !isAuthenticated) {
    return <div data-testid="loading-spinner">Loading...</div>;
  }

  if (attemptsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    );
  }

  const latestAttempt = userAttempts?.find(attempt => attempt.isCompleted);

  if (!latestAttempt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">No Results Found</h1>
              <p className="text-gray-600 mb-4">You haven't completed any quizzes yet.</p>
              <Button onClick={() => setLocation("/student-quiz")}>
                Take Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formatTime = (seconds: number | null) => {
    if (!seconds) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-blue-600";
    return "text-red-600";
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return "Excellent work!";
    if (score >= 80) return "Great job!";
    if (score >= 70) return "Good work!";
    if (score >= 60) return "Keep practicing!";
    return "More study needed.";
  };

  const getPerformanceAnalysis = (score: number, correctAnswers: number) => {
    const percentage = (correctAnswers / latestAttempt.totalQuestions) * 100;
    
    const strengths = [];
    const improvements = [];

    if (percentage >= 80) {
      strengths.push("HTML Structure & Semantics");
      strengths.push("Basic HTML Elements");
    }
    if (percentage >= 70) {
      strengths.push("Form Elements & Attributes");
    }
    if (percentage >= 60) {
      strengths.push("Text Formatting");
    }

    if (percentage < 90) {
      improvements.push("Advanced HTML5 Elements");
    }
    if (percentage < 80) {
      improvements.push("Accessibility Attributes");
    }
    if (percentage < 70) {
      improvements.push("Semantic HTML");
    }

    return { strengths, improvements };
  };

  const analysis = getPerformanceAnalysis(latestAttempt.score, latestAttempt.correctAnswers);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="shadow-xl">
          <CardContent className="p-8 text-center">
            {/* Results Header */}
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-success rounded-full mb-6">
                <Trophy className="text-white h-10 w-10" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Completed!</h1>
              <p className="text-lg text-gray-600">{getScoreMessage(latestAttempt.score)}</p>
            </div>
            
            {/* Score Display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 rounded-xl p-6">
                <div className="flex justify-center mb-3">
                  <div className="p-2 bg-green-100 rounded-full">
                    <TrendingUp className="text-success h-6 w-6" />
                  </div>
                </div>
                <div data-testid="text-final-score" className={`text-4xl font-bold mb-1 ${getScoreColor(latestAttempt.score)}`}>
                  {latestAttempt.score}%
                </div>
                <div className="text-sm text-gray-600">Final Score</div>
              </div>
              
              <div className="bg-blue-50 rounded-xl p-6">
                <div className="flex justify-center mb-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <CheckCircle className="text-primary h-6 w-6" />
                  </div>
                </div>
                <div data-testid="text-correct-answers" className="text-4xl font-bold text-gray-900 mb-1">
                  {latestAttempt.correctAnswers}/{latestAttempt.totalQuestions}
                </div>
                <div className="text-sm text-gray-600">Correct Answers</div>
              </div>
              
              <div className="bg-purple-50 rounded-xl p-6">
                <div className="flex justify-center mb-3">
                  <div className="p-2 bg-purple-100 rounded-full">
                    <Clock className="text-purple-600 h-6 w-6" />
                  </div>
                </div>
                <div data-testid="text-time-taken" className="text-4xl font-bold text-gray-900 mb-1">
                  {formatTime(latestAttempt.timeTaken)}
                </div>
                <div className="text-sm text-gray-600">Time Taken</div>
              </div>
            </div>
            
            {/* Performance Analysis */}
            <Card className="bg-gray-50 mb-8">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Performance Analysis</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Strengths:</h3>
                    <ul className="text-gray-600 space-y-1">
                      {analysis.strengths.map((strength, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircle className="text-success mr-2 h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span data-testid={`text-strength-${index}`}>{strength}</span>
                        </li>
                      ))}
                      {analysis.strengths.length === 0 && (
                        <li className="text-gray-500 italic">Keep studying to build your strengths!</li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Areas for Improvement:</h3>
                    <ul className="text-gray-600 space-y-1">
                      {analysis.improvements.map((improvement, index) => (
                        <li key={index} className="flex items-start">
                          <AlertTriangle className="text-warning mr-2 h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span data-testid={`text-improvement-${index}`}>{improvement}</span>
                        </li>
                      ))}
                      {analysis.improvements.length === 0 && (
                        <li className="text-gray-500 italic">Excellent! You've mastered all areas covered.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Grade Badge */}
            <div className="mb-8">
              <Badge 
                variant="outline" 
                className={`text-lg px-4 py-2 ${
                  latestAttempt.score >= 90 ? 'border-green-500 text-green-700 bg-green-50' :
                  latestAttempt.score >= 80 ? 'border-blue-500 text-blue-700 bg-blue-50' :
                  latestAttempt.score >= 70 ? 'border-yellow-500 text-yellow-700 bg-yellow-50' :
                  'border-red-500 text-red-700 bg-red-50'
                }`}
              >
                {latestAttempt.score >= 90 ? 'A' :
                 latestAttempt.score >= 80 ? 'B' :
                 latestAttempt.score >= 70 ? 'C' :
                 latestAttempt.score >= 60 ? 'D' : 'F'} Grade
              </Badge>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                data-testid="button-retake-quiz"
                onClick={() => setLocation("/student-quiz")}
                size="lg"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Retake Quiz
              </Button>
              <Button 
                data-testid="button-back-to-home"
                onClick={() => setLocation("/")}
                variant="outline"
                size="lg"
              >
                <Home className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </div>

            {/* Quiz Details */}
            <div className="mt-8 pt-6 border-t border-gray-200 text-sm text-gray-600">
              <p>
                Quiz completed on {new Date(latestAttempt.completedAt!).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
