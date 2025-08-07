import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchPublic } from '@/lib/api';

type UserRole = 'student' | 'teacher';

interface User {
  id?: string;
  name: string;
  email: string;
  profileImage?: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: UserRole, profileImage?: string | null) => Promise<boolean>;
  logout: () => void;
  isTeacher: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = "http://localhost:8000"; // Ensure this matches your backend URL

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper to refresh user from localStorage
  const refreshUserFromStorage = () => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('role');
      localStorage.removeItem('userProfileImage');
    }
  };

  useEffect(() => {
    refreshUserFromStorage();
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const data = await fetchPublic('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      const loggedInUser: User = {
        name: data.name,
        email: email,
        profileImage: data.profileImage,
        role: data.role,
      };

      setUser(loggedInUser);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userName', data.name);
      localStorage.setItem('userEmail', email);
      if (data.profileImage) {
        localStorage.setItem('userProfileImage', data.profileImage);
      } else {
        localStorage.removeItem('userProfileImage');
      }
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserRole,
    profileImage?: string | null
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      await fetchPublic('/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role, profileImage }),
      });
      return true;
    } catch (error) {
      console.error('Signup error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    // Clear all user-related data from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('role');
    localStorage.removeItem('userProfileImage');
  };

  const isTeacher = user?.role === 'teacher';

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, isTeacher }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
