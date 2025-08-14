import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Brain, TrendingUp, Smartphone, Code, Play, Users, Clock, Star } from "lucide-react";

export default function Landing() {
  const { user, isAuthenticated } = useAuth();

  const handleAuth = () => {
    window.location.href = "/api/login";
  };

  const handleRoleSelection = (role: "student" | "teacher") => {
    if (isAuthenticated && user) {
      // Update user role and redirect
      fetch('/api/auth/user/role', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
        credentials: 'include',
      }).then(() => {
        window.location.reload();
      });
    }
  };

  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full mb-6">
              <GraduationCap className="text-white h-10 w-10" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome, {user.firstName || user.email}!
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Choose your role to get started with the HTML Quiz Platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="hover:shadow-xl transition-shadow cursor-pointer" onClick={() => handleRoleSelection("student")}>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <GraduationCap className="text-primary h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4">I'm a Student</h3>
                <p className="text-gray-600 mb-6">
                  Take interactive HTML quizzes and track your learning progress
                </p>
                <Button data-testid="button-student-role" className="w-full">
                  <Play className="mr-2 h-4 w-4" />
                  Start Learning
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow cursor-pointer" onClick={() => handleRoleSelection("teacher")}>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="text-success h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4">I'm a Teacher</h3>
                <p className="text-gray-600 mb-6">
                  Monitor student progress and manage quiz assessments
                </p>
                <Button data-testid="button-teacher-role" variant="outline" className="w-full border-success text-success hover:bg-success hover:text-white">
                  <Users className="mr-2 h-4 w-4" />
                  Teacher Dashboard
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full mb-6">
            <GraduationCap className="text-white h-10 w-10" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Master HTML with{" "}
            <span className="text-primary">Interactive Quizzes</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A comprehensive platform for teachers to create HTML assessments and students to learn through engaging quizzes with instant feedback.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              data-testid="button-get-started"
              onClick={handleAuth}
              size="lg" 
              className="px-8 py-4 text-lg"
            >
              <GraduationCap className="mr-2 h-5 w-5" />
              Get Started
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="hover:shadow-xl transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Brain className="text-success h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Interactive Learning</h3>
              <p className="text-gray-600">25 carefully crafted HTML questions with multiple choice answers and instant feedback.</p>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-xl transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Progress Tracking</h3>
              <p className="text-gray-600">Teachers can monitor student performance and identify areas for improvement.</p>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-xl transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Smartphone className="text-purple-600 h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Responsive Design</h3>
              <p className="text-gray-600">Take quizzes on any device - desktop, tablet, or mobile with seamless experience.</p>
            </CardContent>
          </Card>
        </div>

        {/* Authentication Section */}
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Get Started</h2>
              <p className="text-gray-600">Sign up or sign in to access the platform</p>
            </div>
            
            <div className="space-y-4">
              <Button 
                data-testid="button-auth"
                onClick={handleAuth}
                className="w-full"
                size="lg"
              >
                <Code className="mr-2 h-4 w-4" />
                Continue with Replit Auth
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">New to the platform?</span>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 text-center">
                Teachers and students use the same authentication system. Your role will be determined based on your access permissions.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
