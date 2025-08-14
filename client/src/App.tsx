import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";

import SimpleLogin from "@/pages/simple-login";
import TeacherDashboard from "@/pages/teacher-dashboard";
import StudentQuiz from "@/pages/student-quiz";
import QuizResults from "@/pages/quiz-results";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isAuthenticated, isLoading, error } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Switch>
        {isLoading && !error ? (
          <Route>
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-gray-600">Loading...</p>
              </div>
            </div>
          </Route>
        ) : !isAuthenticated || error || !user ? (
          <Route path="/" component={SimpleLogin} />
        ) : user.role === "teacher" ? (
          <>
            <Route path="/" component={TeacherDashboard} />
            <Route path="/teacher-dashboard" component={TeacherDashboard} />
            <Route path="/student-quiz" component={StudentQuiz} />
            <Route path="/quiz-results" component={QuizResults} />
          </>
        ) : (
          <>
            <Route path="/" component={StudentQuiz} />
            <Route path="/student-quiz" component={StudentQuiz} />
            <Route path="/quiz-results" component={QuizResults} />
            <Route path="/teacher-dashboard" component={TeacherDashboard} />
          </>
        )}
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
