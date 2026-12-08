import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from '../config/firebase/auth';
import { hasValidSessionCookie, clearSessionCookies } from '../services/firebase/authService';

/**
 * Hook to track and provide the current Firebase authentication state
 * and enforce manual cookie-based session expiration.
 */
export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      // Check if we have a valid session cookie for this user
      // If Firebase says logged in but cookie is gone (expired after 1 week), force logout
      if (currentUser && !hasValidSessionCookie()) {
        signOut(auth).then(() => {
          setUser(null);
          clearSessionCookies();
          setLoading(false);
        });
      } else {
        setUser(currentUser);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  return { user, loading, isAuthenticated: !!user };
};