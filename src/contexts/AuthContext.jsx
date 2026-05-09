import { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';

// Determine synchronously at module load time whether Firebase is configured.
// This avoids a race condition where useFallback state is still false when
// a user clicks Sign Up/Sign In immediately after the page loads.
const IS_FIREBASE_CONFIGURED = Boolean(auth);

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!IS_FIREBASE_CONFIGURED) {
      // Fallback mode: read from localStorage
      const savedUser = localStorage.getItem('mockUser');
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch {
          localStorage.removeItem('mockUser');
        }
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (email, password, name) => {
    if (!IS_FIREBASE_CONFIGURED) {
      const user = { uid: 'mock-' + Date.now(), email, displayName: name || email };
      localStorage.setItem('mockUser', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const login = async (email, password) => {
    if (!IS_FIREBASE_CONFIGURED) {
      const user = { uid: 'mock-' + Date.now(), email, displayName: email };
      localStorage.setItem('mockUser', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async () => {
    if (!IS_FIREBASE_CONFIGURED) {
      const user = { uid: 'mock-google', email: 'google@example.com', displayName: 'Google User' };
      localStorage.setItem('mockUser', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    return signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    if (!IS_FIREBASE_CONFIGURED) {
      localStorage.removeItem('mockUser');
      setCurrentUser(null);
      return;
    }
    return signOut(auth);
  };

  const value = {
    currentUser,
    signup,
    login,
    loginWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
