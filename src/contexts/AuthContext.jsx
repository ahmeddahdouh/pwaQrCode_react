import { createContext, useContext, useState, useEffect } from 'react';
import { getUser, addUser, hashPassword } from '../services/database';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier si un utilisateur est déjà connecté
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const user = await getUser(email);
      if (!user) {
        throw new Error('Email ou mot de passe incorrect');
      }

      if (user.password !== hashPassword(password)) {
        throw new Error('Email ou mot de passe incorrect');
      }

      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (name, email, password) => {
    try {
      const existingUser = await getUser(email);
      if (existingUser) {
        throw new Error('Un compte existe déjà avec cet email');
      }

      const user = {
        name,
        email,
        password: hashPassword(password),
        createdAt: new Date().toISOString()
      };

      await addUser(user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const value = {
    currentUser,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
