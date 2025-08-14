import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Code, 
  Play, 
  Clock, 
  Star, 
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Send,
  RotateCcw,
  Bookmark,
  LogOut
} from "lucide-react";
import { useLocation } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

type Question = {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  difficulty: string;
  topic: string;
};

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

export default function StudentQuiz() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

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

  const [currentAttempt, setCurrentAttempt] = useState<QuizAttempt | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes
  const [quizStarted, setQuizStarted] = useState(false);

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

  const { data: questions, isLoading: questionsLoading } = useQuery<Question[]>({
    queryKey: ["/api/questions"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: userAttempts } = useQuery<QuizAttempt[]>({
    queryKey: ["/api/quiz-attempts/user"],
    enabled: isAuthenticated,
    retry: false,
  });

  const createAttemptMutation = useMutation({
    mutationFn: async (attemptData: any) => {
      const response = await apiRequest("POST", "/api/quiz-attempts", attemptData);
      return await response.json();
    },
    onSuccess: (data) => {
      setCurrentAttempt(data);
      setQuizStarted(true);
      startTimer();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to start quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateAttemptMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/quiz-attempts/${id}`, updates);
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.isCompleted) {
        queryClient.invalidateQueries({ queryKey: ["/api/quiz-attempts/user"] });
        setLocation("/quiz-results");
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const startTimer = () => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  };

  const handleStartQuiz = () => {
    if (!questions || questions.length === 0) {
      toast({
        title: "Error",
        description: "No questions available. Please try again later.",
        variant: "destructive",
      });
      return;
    }

    createAttemptMutation.mutate({
      score: 0,
      correctAnswers: 0,
      totalQuestions: questions.length,
      answers: {},
      isCompleted: false,
    });
  };

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmitQuiz = () => {
    if (!currentAttempt || !questions) return;

    const correctAnswers = questions.reduce((count, question) => {
      return answers[question.id] === question.correctAnswer ? count + 1 : count;
    }, 0);

    const score = Math.round((correctAnswers / questions.length) * 100);
    const timeTaken = 1800 - timeRemaining;

    updateAttemptMutation.mutate({
      id: currentAttempt.id,
      updates: {
        score,
        correctAnswers,
        answers,
        timeTaken,
        isCompleted: true,
      },
    });
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!questions || questions.length === 0) return 0;
    return Math.round(((currentQuestionIndex + 1) / questions.length) * 100);
  };

  const hasAnswered = (questionId: number) => {
    return questionId in answers;
  };

  if (isLoading || !isAuthenticated) {
    return <div data-testid="loading-spinner">Loading...</div>;
  }

  if (questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quiz questions...</p>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">No Questions Available</h1>
              <p className="text-gray-600">Please contact your teacher to set up the quiz.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Quiz Start Screen
  if (!quizStarted) {
    const latestAttempt = userAttempts?.[0];
    const hasCompletedQuiz = latestAttempt?.isCompleted;

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-2xl mx-auto px-4">
          <Card className="shadow-xl">
            <CardContent className="p-8 text-center">
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1"></div>
                <div className="flex flex-col items-center flex-1">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full mb-6">
                    <Code className="text-white h-10 w-10" />
                  </div>
                </div>
                <div className="flex-1 flex justify-end">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                    data-testid="button-logout"
                    className="flex items-center space-x-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">{logoutMutation.isPending ? "Logging out..." : "Logout"}</span>
                  </Button>
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">HTML Knowledge Quiz</h1>
              <p className="text-lg text-gray-600 mb-8">Test your understanding of HTML fundamentals with 25 carefully crafted questions.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 rounded-lg p-4">
                  <BookOpen className="text-primary h-8 w-8 mx-auto mb-2" />
                  <div className="text-sm text-gray-600">Total Questions</div>
                  <div data-testid="text-total-questions" className="text-xl font-bold text-gray-900">{questions.length}</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <Clock className="text-success h-8 w-8 mx-auto mb-2" />
                  <div className="text-sm text-gray-600">Time Limit</div>
                  <div data-testid="text-time-limit" className="text-xl font-bold text-gray-900">30 mins</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <Star className="text-purple-600 h-8 w-8 mx-auto mb-2" />
                  <div className="text-sm text-gray-600">Passing Score</div>
                  <div data-testid="text-passing-score" className="text-xl font-bold text-gray-900">70%</div>
                </div>
              </div>
              
              <div className="space-y-4 text-left mb-8">
                <h3 className="font-semibold text-gray-900">Instructions:</h3>
                <ul className="text-gray-600 space-y-2">
                  <li className="flex items-start">
                    <span className="text-success mr-2">✓</span>
                    Read each question carefully before selecting your answer
                  </li>
                  <li className="flex items-start">
                    <span className="text-success mr-2">✓</span>
                    You can navigate between questions using the navigation panel
                  </li>
                  <li className="flex items-start">
                    <span className="text-success mr-2">✓</span>
                    Make sure to review your answers before final submission
                  </li>
                  <li className="flex items-start">
                    <span className="text-success mr-2">✓</span>
                    You will receive immediate feedback after submission
                  </li>
                </ul>
              </div>

              {hasCompletedQuiz && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <p className="text-green-800">
                    You have already completed this quiz with a score of <strong>{latestAttempt.score}%</strong>. 
                    You can retake it if you'd like to improve your score.
                  </p>
                </div>
              )}
              
              <Button 
                data-testid="button-start-quiz"
                onClick={handleStartQuiz}
                size="lg"
                className="w-full"
                disabled={createAttemptMutation.isPending}
              >
                <Play className="mr-2 h-5 w-5" />
                {createAttemptMutation.isPending ? "Starting Quiz..." : "Start Quiz"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Quiz Interface
  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Quiz Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">HTML Quiz</h1>
              <Badge variant="outline">
                Question <span data-testid="text-current-question">{currentQuestionIndex + 1}</span> of {questions.length}
              </Badge>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-gray-400" />
                <span data-testid="text-time-remaining" className="text-lg font-mono text-gray-900">{formatTime(timeRemaining)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Progress:</span>
                <div className="w-32">
                  <Progress value={getProgressPercentage()} className="h-2" />
                </div>
                <span data-testid="text-progress-percentage" className="text-sm text-gray-600">{getProgressPercentage()}%</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                data-testid="button-logout-quiz"
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">{logoutMutation.isPending ? "Logging out..." : "Logout"}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Question Navigation Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Question Navigation</h2>
                <div className="grid grid-cols-5 gap-2 mb-6">
                  {questions.map((question, index) => (
                    <Button
                      key={question.id}
                      data-testid={`button-question-${index + 1}`}
                      variant={index === currentQuestionIndex ? "default" : hasAnswered(question.id) ? "outline" : "ghost"}
                      size="sm"
                      className={`w-10 h-10 p-0 ${
                        index === currentQuestionIndex 
                          ? "bg-primary text-white" 
                          : hasAnswered(question.id) 
                          ? "border-green-300 bg-green-50 text-green-700" 
                          : "border-gray-300 text-gray-700"
                      }`}
                      onClick={() => setCurrentQuestionIndex(index)}
                    >
                      {index + 1}
                    </Button>
                  ))}
                </div>
                
                <div className="text-sm text-gray-600 space-y-2 mb-6">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-primary rounded"></div>
                    <span>Current</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-green-300 bg-green-50 rounded"></div>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-gray-300 bg-white rounded"></div>
                    <span>Not Answered</span>
                  </div>
                </div>
                
                <Button 
                  data-testid="button-submit-quiz"
                  onClick={handleSubmitQuiz}
                  className="w-full bg-success hover:bg-green-700"
                  disabled={updateAttemptMutation.isPending}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {updateAttemptMutation.isPending ? "Submitting..." : "Submit Quiz"}
                </Button>
              </CardContent>
            </Card>
          </div>
          
          {/* Main Question Area */}
          <div className="lg:col-span-3">
            <Card>
              <CardContent className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <h2 data-testid="text-question-number" className="text-2xl font-bold text-gray-900">Question {currentQuestionIndex + 1}</h2>
                  <Badge variant="outline" className="capitalize">
                    {currentQuestion.difficulty}
                  </Badge>
                </div>
                
                <div className="mb-8">
                  <p data-testid="text-question-content" className="text-lg text-gray-800 leading-relaxed">
                    {currentQuestion.question}
                  </p>
                </div>
                
                <div className="space-y-4">
                  {[
                    { key: 'a', text: currentQuestion.optionA },
                    { key: 'b', text: currentQuestion.optionB },
                    { key: 'c', text: currentQuestion.optionC },
                    { key: 'd', text: currentQuestion.optionD },
                  ].map((option) => (
                    <label 
                      key={option.key}
                      className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        answers[currentQuestion.id] === option.key
                          ? 'border-blue-300 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name={`question-${currentQuestion.id}`}
                        value={option.key}
                        checked={answers[currentQuestion.id] === option.key}
                        onChange={() => handleAnswerSelect(currentQuestion.id, option.key)}
                        className="mt-1 mr-4 text-primary focus:ring-primary"
                        data-testid={`input-option-${option.key}`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-900 font-medium">{option.key.toUpperCase()}.</span>
                        </div>
                        <span data-testid={`text-option-${option.key}`} className="text-gray-800">{option.text}</span>
                      </div>
                    </label>
                  ))}
                </div>
                
                {/* Navigation Buttons */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                  <Button 
                    data-testid="button-previous-question"
                    onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentQuestionIndex === 0}
                    variant="outline"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center space-x-4">
                    <Button 
                      data-testid="button-clear-answer"
                      onClick={() => {
                        setAnswers(prev => {
                          const newAnswers = { ...prev };
                          delete newAnswers[currentQuestion.id];
                          return newAnswers;
                        });
                      }}
                      variant="outline"
                      size="sm"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Clear Answer
                    </Button>
                  </div>
                  
                  <Button 
                    data-testid="button-next-question"
                    onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                    disabled={currentQuestionIndex === questions.length - 1}
                  >
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
