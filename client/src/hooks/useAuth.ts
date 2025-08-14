import { useState, useEffect } from "react";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    if (!hasChecked) {
      // Try to fetch user data once
      fetch('/api/auth/user', {
        credentials: 'include',
      })
        .then(async (response) => {
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            setUser(null);
          }
        })
        .catch(() => {
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
          setHasChecked(true);
        });
    }
  }, [hasChecked]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error: null,
  };
}
