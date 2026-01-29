import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import AuthScreen from './components/AuthScreen';
import ScannerScreen from './components/ScannerScreen';
import Toast from './components/Toast';
import './App.css';

function App() {
  const { currentUser, loading } = useAuth();
  const [toast, setToast] = useState({ show: false, message: '' });

  const showToast = (message, duration = 3000) => {
    setToast({ show: true, message });
    setTimeout(() => {
      setToast({ show: false, message: '' });
    }, duration);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="app">
      {!currentUser ? (
        <AuthScreen showToast={showToast} />
      ) : (
        <ScannerScreen showToast={showToast} />
      )}
      <Toast show={toast.show} message={toast.message} />
    </div>
  );
}

export default App;
