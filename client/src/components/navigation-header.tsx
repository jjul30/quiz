import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Code, LogOut, Users, GraduationCap } from "lucide-react";
import { useLocation } from "wouter";

export default function NavigationHeader() {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const navigateToRole = (role: "teacher" | "student") => {
    if (role === "teacher") {
      setLocation("/teacher-dashboard");
    } else {
      setLocation("/student-quiz");
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <button 
              data-testid="button-home"
              onClick={() => setLocation("/")}
              className="flex items-center hover:opacity-80 transition-opacity"
            >
              <Code className="text-primary h-8 w-8 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">HTML Quiz Platform</h1>
            </button>
          </div>

          {isAuthenticated && user && (
            <nav className="hidden md:flex space-x-8">
              <Button 
                data-testid="button-nav-home"
                variant="ghost" 
                onClick={() => setLocation("/")}
                className={location === "/" ? "text-primary" : "text-gray-500 hover:text-gray-900"}
              >
                Home
              </Button>
              
              {user.role === "teacher" && (
                <Button 
                  data-testid="button-nav-teacher"
                  variant="ghost" 
                  onClick={() => navigateToRole("teacher")}
                  className={location === "/teacher-dashboard" ? "text-primary" : "text-gray-500 hover:text-gray-900"}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Teacher Dashboard
                </Button>
              )}
              
              {user.role === "student" && (
                <Button 
                  data-testid="button-nav-student"
                  variant="ghost" 
                  onClick={() => navigateToRole("student")}
                  className={location === "/student-quiz" ? "text-primary" : "text-gray-500 hover:text-gray-900"}
                >
                  <GraduationCap className="mr-2 h-4 w-4" />
                  Take Quiz
                </Button>
              )}
            </nav>
          )}

          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.profileImageUrl || undefined} />
                  <AvatarFallback>
                    {user.firstName?.[0] || user.email?.[0] || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span data-testid="text-user-name" className="text-sm font-medium text-gray-700">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user.email}
                </span>
                <Button 
                  data-testid="button-logout"
                  variant="ghost" 
                  size="sm"
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button 
                data-testid="button-login"
                onClick={handleLogin}
                size="sm"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
