import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AuthScreen.css';

const AuthScreen = ({ showToast }) => {
  const [activeTab, setActiveTab] = useState('login');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loginError, setLoginError] = useState('');
  const [registerError, setRegisterError] = useState('');
  const { login, register } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    
    const result = await login(loginData.email, loginData.password);
    
    if (result.success) {
      showToast('Connexion réussie !');
    } else {
      setLoginError(result.error);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError('');

    if (registerData.password !== registerData.confirm) {
      setRegisterError('Les mots de passe ne correspondent pas');
      return;
    }

    if (registerData.password.length < 6) {
      setRegisterError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    const result = await register(registerData.name, registerData.email, registerData.password);
    
    if (result.success) {
      showToast('Compte créé avec succès !');
      setActiveTab('login');
      setLoginData({ ...loginData, email: registerData.email });
      setRegisterData({ name: '', email: '', password: '', confirm: '' });
    } else {
      setRegisterError(result.error);
    }
  };

  return (
    <div className="auth-screen screen active">
      <div className="auth-container">
        <div className="auth-header">
          <div className="logo-container">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M3 9h18M9 3v18"/>
            </svg>
            <h1 className="app-title">ScanFlow</h1>
          </div>
          <p className="app-subtitle">Votre gestionnaire de scans intelligent</p>
        </div>

        <div className="auth-tabs">
          <button 
            className={`tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => setActiveTab('login')}
          >
            Connexion
          </button>
          <button 
            className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => setActiveTab('register')}
          >
            Inscription
          </button>
        </div>

        {activeTab === 'login' ? (
          <form className="auth-form active" onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input 
                type="email" 
                id="login-email" 
                required 
                placeholder="votre@email.com"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Mot de passe</label>
              <input 
                type="password" 
                id="login-password" 
                required 
                placeholder="••••••••"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <span>Se connecter</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
            {loginError && <p className="form-error">{loginError}</p>}
          </form>
        ) : (
          <form className="auth-form active" onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="register-name">Nom complet</label>
              <input 
                type="text" 
                id="register-name" 
                required 
                placeholder="Jean Dupont"
                value={registerData.name}
                onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-email">Email</label>
              <input 
                type="email" 
                id="register-email" 
                required 
                placeholder="votre@email.com"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-password">Mot de passe</label>
              <input 
                type="password" 
                id="register-password" 
                required 
                placeholder="••••••••"
                minLength="6"
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="register-confirm">Confirmer le mot de passe</label>
              <input 
                type="password" 
                id="register-confirm" 
                required 
                placeholder="••••••••"
                value={registerData.confirm}
                onChange={(e) => setRegisterData({ ...registerData, confirm: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <span>Créer un compte</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="8.5" cy="7" r="4"/>
                <line x1="20" y1="8" x2="20" y2="14"/>
                <line x1="23" y1="11" x2="17" y2="11"/>
              </svg>
            </button>
            {registerError && <p className="form-error">{registerError}</p>}
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;
